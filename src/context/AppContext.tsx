import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  AppData,
  LearningPlanState,
  LearningTopic,
  LearningTopicInput,
  Project,
  ProjectInput,
  Skill,
  SkillLevel,
  Task,
  TaskInput,
  TaskStatus,
  UserPreferences,
} from '../types';
import {
  clearStoredData,
  loadAppData,
  saveAppData,
} from '../services/storage';
import { createDefaultData } from '../services/seedData';
import { getLearningPlan, getPlanStepKey } from '../services/learningPlans';
import {
  applyTaskCompletionToTopics,
  createLearningTasks,
  setStepCompleted,
} from '../services/learningTasks';
import { getTodayString } from '../utils/date';
import { useToast } from './ToastContext';

/**
 * One context for all application data.
 *
 * The provider owns the `AppData` state and exposes small action functions.
 * Pages never call LocalStorage directly: they call an action, React state
 * updates, and a debounced effect saves the new object to storage.
 */

interface AppContextValue {
  tasks: Task[];
  projects: Project[];
  topics: LearningTopic[];
  skills: Skill[];
  preferences: UserPreferences;
  lastSavedAt: string | null;
  storageError: string | null;

  addTask: (input: TaskInput) => Task;
  updateTask: (id: string, changes: Partial<TaskInput>) => void;
  deleteTask: (id: string) => void;
  toggleTaskCompleted: (id: string) => void;

  addProject: (input: ProjectInput) => Project;
  updateProject: (id: string, changes: Partial<ProjectInput>) => void;
  deleteProject: (id: string) => void;

  addTopic: (input: LearningTopicInput) => LearningTopic;
  updateTopic: (id: string, changes: Partial<LearningTopicInput>) => void;
  deleteTopic: (id: string) => void;

  /** Starts (or restarts) a topic's learning plan and its linked tasks. */
  startLearningPlan: (topicId: string) => void;
  resumeLearningPlan: (topicId: string) => void;
  pauseLearningPlan: (topicId: string) => void;
  stopLearningPlan: (topicId: string) => void;
  /** Checks or unchecks one plan step and mirrors it to the linked task. */
  toggleLearningStep: (
    topicId: string,
    moduleKey: string,
    subtopicKey: string,
  ) => void;

  updateSkillLevel: (id: string, level: SkillLevel) => void;
  addSkill: (name: string) => Skill | null;
  deleteSkill: (id: string) => void;

  updatePreferences: (changes: Partial<UserPreferences>) => void;
  replaceAllData: (data: AppData) => void;
  resetAllData: () => void;
  /** A safe copy of the current state, used for JSON export. */
  getSnapshot: () => AppData;
}

const AppContext = createContext<AppContextValue | null>(null);

function cleanTags(tags: string[]): string[] {
  return [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))];
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [loadResult] = useState(loadAppData);
  const [data, setData] = useState<AppData>(loadResult.data);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const warningShown = useRef(false);
  const { showToast } = useToast();

  // Show a storage warning once, if the saved data could not be restored.
  useEffect(() => {
    if (loadResult.warning !== null && !warningShown.current) {
      warningShown.current = true;
      showToast(loadResult.warning, 'error');
    }
  }, [loadResult.warning, showToast]);

  // Keep the <html data-theme> attribute in sync with preferences.
  useEffect(() => {
    document.documentElement.dataset.theme = data.preferences.theme;
    document.documentElement.style.colorScheme = data.preferences.theme;
  }, [data.preferences.theme]);

  // Debounced persistence: rapid edits produce a single write.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = saveAppData(data);
      if (saved) {
        setLastSavedAt(new Date().toISOString());
        setStorageError(null);
      } else {
        setStorageError(
          'Changes could not be saved. Your browser storage may be full or blocked.',
        );
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [data]);

  /* -------------------------------- Tasks -------------------------------- */

  function addTask(input: TaskInput): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: uuidv4(),
      ...input,
      title: input.title.trim(),
      description: input.description.trim(),
      tags: cleanTags(input.tags),
      dueDate: input.dueDate || null,
      dueTime: input.dueTime || null,
      projectId: input.projectId || null,
      learningTask: input.learningTask ?? null,
      status: input.status,
      createdAt: now,
      updatedAt: now,
      completedAt: input.status === 'completed' ? now : null,
    };

    setData((current) => ({ ...current, tasks: [task, ...current.tasks] }));
    return task;
  }

  function updateTask(id: string, changes: Partial<TaskInput>): void {
    const now = new Date().toISOString();
    const today = getTodayString();

    setData((current) => {
      const previous = current.tasks.find((task) => task.id === id);

      const tasks = current.tasks.map((task) => {
        if (task.id !== id) {
          return task;
        }

        const next: Task = {
          ...task,
          ...changes,
          title:
            changes.title !== undefined ? changes.title.trim() : task.title,
          description:
            changes.description !== undefined
              ? changes.description.trim()
              : task.description,
          tags: changes.tags !== undefined ? cleanTags(changes.tags) : task.tags,
          dueDate:
            changes.dueDate !== undefined
              ? changes.dueDate || null
              : task.dueDate,
          dueTime:
            changes.dueTime !== undefined
              ? changes.dueTime || null
              : task.dueTime,
          projectId:
            changes.projectId !== undefined
              ? changes.projectId || null
              : task.projectId,
          learningTask:
            changes.learningTask !== undefined
              ? changes.learningTask
              : task.learningTask,
          updatedAt: now,
        };

        // `completedAt` is managed here so it always matches the status.
        next.completedAt =
          next.status === 'completed' ? (task.completedAt ?? now) : null;

        return next;
      });

      const updated = tasks.find((task) => task.id === id);
      const link = previous?.learningTask ?? null;
      const topics =
        link !== null &&
        updated !== undefined &&
        previous !== undefined &&
        previous.status !== updated.status
          ? applyTaskCompletionToTopics(
              current.topics,
              link.topicId,
              link.moduleKey,
              link.subtopicKey,
              updated.status === 'completed',
              now,
              today,
            )
          : current.topics;

      return { ...current, tasks, topics };
    });
  }

  function deleteTask(id: string): void {
    setData((current) => ({
      ...current,
      tasks: current.tasks.filter((task) => task.id !== id),
    }));
  }

  function toggleTaskCompleted(id: string): void {
    const now = new Date().toISOString();
    const today = getTodayString();

    setData((current) => {
      const previous = current.tasks.find((task) => task.id === id);
      if (previous === undefined) {
        return current;
      }

      const isCompleted = previous.status === 'completed';
      const nextStatus: TaskStatus = isCompleted ? 'not-started' : 'completed';
      const tasks = current.tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              status: nextStatus,
              completedAt: isCompleted ? null : now,
              updatedAt: now,
            }
          : task,
      );
      const link = previous.learningTask;
      const topics =
        link === null
          ? current.topics
          : applyTaskCompletionToTopics(
              current.topics,
              link.topicId,
              link.moduleKey,
              link.subtopicKey,
              !isCompleted,
              now,
              today,
            );

      return { ...current, tasks, topics };
    });
  }

  /* ------------------------------- Projects ------------------------------ */

  function addProject(input: ProjectInput): Project {
    const now = new Date().toISOString();
    const project: Project = {
      id: uuidv4(),
      ...input,
      title: input.title.trim(),
      description: input.description.trim(),
      startDate: input.startDate || getTodayString(),
      targetDate:
        input.targetDate || input.startDate || getTodayString(),
      createdAt: now,
      updatedAt: now,
    };

    setData((current) => ({
      ...current,
      projects: [project, ...current.projects],
    }));
    return project;
  }

  function updateProject(
    id: string,
    changes: Partial<ProjectInput>,
  ): void {
    const now = new Date().toISOString();

    setData((current) => ({
      ...current,
      projects: current.projects.map((project) => {
        if (project.id !== id) {
          return project;
        }
        return {
          ...project,
          ...changes,
          title:
            changes.title !== undefined
              ? changes.title.trim()
              : project.title,
          description:
            changes.description !== undefined
              ? changes.description.trim()
              : project.description,
          updatedAt: now,
        };
      }),
    }));
  }

  /** Tasks are kept when a project is deleted; they simply become standalone. */
  function deleteProject(id: string): void {
    const now = new Date().toISOString();

    setData((current) => ({
      ...current,
      projects: current.projects.filter((project) => project.id !== id),
      tasks: current.tasks.map((task) =>
        task.projectId === id
          ? { ...task, projectId: null, updatedAt: now }
          : task,
      ),
    }));
  }

  /* ------------------------------- Roadmap ------------------------------- */

  function addTopic(input: LearningTopicInput): LearningTopic {
    const today = getTodayString();
    const topic: LearningTopic = {
      ...input,
      id: uuidv4(),
      name: input.name.trim(),
      description: input.description.trim(),
      completedAt:
        input.status === 'completed' ? (input.completedAt ?? today) : null,
      startDate:
        input.startDate ??
        (input.status === 'learning' || input.status === 'practicing'
          ? today
          : null),
    };

    setData((current) => ({
      ...current,
      topics: [...current.topics, topic],
    }));
    return topic;
  }

  function updateTopic(
    id: string,
    changes: Partial<LearningTopicInput>,
  ): void {
    setData((current) => ({
      ...current,
      topics: current.topics.map((topic) => {
        if (topic.id !== id) {
          return topic;
        }

        const next: LearningTopic = { ...topic, ...changes };
        if (next.name.trim() === '') {
          next.name = topic.name;
        }

        // Completion dates are only set when the user explicitly completes
        // a topic, and cleared if the status moves back to in-progress.
        if (next.status === 'completed') {
          next.completedAt = next.completedAt ?? getTodayString();
        } else {
          next.completedAt = null;
        }

        // Starting a topic records a start date automatically (once).
        if (
          (next.status === 'learning' || next.status === 'practicing') &&
          next.startDate === null
        ) {
          next.startDate = getTodayString();
        }

        return next;
      }),
    }));
  }

  function deleteTopic(id: string): void {
    setData((current) => ({
      ...current,
      topics: current.topics.filter((topic) => topic.id !== id),
    }));
  }

  function activateLearningPlan(topicId: string): void {
    const now = new Date().toISOString();
    const today = getTodayString();

    setData((current) => {
      const topic = current.topics.find((item) => item.id === topicId);
      if (topic === undefined) {
        return current;
      }

      const previous = topic.learningPlan;
      if (previous !== null && previous.status === 'completed') {
        return current;
      }

      const plan = getLearningPlan(topic);
      const base: LearningPlanState = previous ?? {
        status: 'active',
        startedAt: now,
        pausedAt: null,
        stoppedAt: null,
        completedAt: null,
        completedStepKeys: [],
        generatedTaskKeys: [],
      };
      const state: LearningPlanState = {
        ...base,
        status: 'active',
        pausedAt: null,
        stoppedAt: null,
        completedAt: null,
        startedAt: base.startedAt === '' ? now : base.startedAt,
      };

      const { tasks: newTasks, generatedTaskKeys } = createLearningTasks(
        topic,
        plan,
        state,
        current.tasks,
        now,
      );

      const nextTopic: LearningTopic = {
        ...topic,
        // Starting a plan promotes a fresh topic to "learning" but never
        // un-completes a topic the user has already finished.
        status:
          topic.status === 'not-started' ? 'learning' : topic.status,
        startDate: topic.startDate ?? today,
        learningPlan: { ...state, generatedTaskKeys },
      };

      return {
        ...current,
        tasks: [...newTasks, ...current.tasks],
        topics: current.topics.map((item) =>
          item.id === topicId ? nextTopic : item,
        ),
      };
    });
  }

  function startLearningPlan(topicId: string): void {
    activateLearningPlan(topicId);
  }

  function resumeLearningPlan(topicId: string): void {
    activateLearningPlan(topicId);
  }

  function pauseLearningPlan(topicId: string): void {
    const now = new Date().toISOString();

    setData((current) => ({
      ...current,
      topics: current.topics.map((topic) => {
        if (
          topic.id !== topicId ||
          topic.learningPlan === null ||
          topic.learningPlan.status !== 'active'
        ) {
          return topic;
        }
        return {
          ...topic,
          learningPlan: {
            ...topic.learningPlan,
            status: 'paused',
            pausedAt: now,
          },
        };
      }),
    }));
  }

  function stopLearningPlan(topicId: string): void {
    const now = new Date().toISOString();

    setData((current) => ({
      ...current,
      topics: current.topics.map((topic) => {
        if (
          topic.id !== topicId ||
          topic.learningPlan === null ||
          topic.learningPlan.status === 'completed' ||
          topic.learningPlan.status === 'stopped'
        ) {
          return topic;
        }
        return {
          ...topic,
          learningPlan: {
            ...topic.learningPlan,
            status: 'stopped',
            stoppedAt: now,
            pausedAt: null,
          },
        };
      }),
    }));
  }

  function toggleLearningStep(
    topicId: string,
    moduleKey: string,
    subtopicKey: string,
  ): void {
    const now = new Date().toISOString();
    const today = getTodayString();

    setData((current) => {
      const topic = current.topics.find((item) => item.id === topicId);
      if (topic === undefined || topic.learningPlan === null) {
        return current;
      }

      const stepKey = getPlanStepKey(moduleKey, subtopicKey);
      const wasCompleted =
        topic.learningPlan.completedStepKeys.includes(stepKey);
      const nextTopic = setStepCompleted(
        topic,
        getLearningPlan(topic),
        moduleKey,
        subtopicKey,
        !wasCompleted,
        now,
        today,
      );

      const tasks = current.tasks.map((task) => {
        const link = task.learningTask;
        if (
          link === null ||
          link.topicId !== topicId ||
          link.moduleKey !== moduleKey ||
          link.subtopicKey !== subtopicKey
        ) {
          return task;
        }
        const nextStatus: TaskStatus = wasCompleted
          ? 'not-started'
          : 'completed';
        return {
          ...task,
          status: nextStatus,
          completedAt: wasCompleted ? null : now,
          updatedAt: now,
        };
      });

      return {
        ...current,
        tasks,
        topics: current.topics.map((item) =>
          item.id === topicId ? nextTopic : item,
        ),
      };
    });
  }

  /* -------------------------------- Skills ------------------------------- */

  function updateSkillLevel(id: string, level: SkillLevel): void {
    const now = new Date().toISOString();

    setData((current) => ({
      ...current,
      skills: current.skills.map((skill) =>
        skill.id === id ? { ...skill, level, updatedAt: now } : skill,
      ),
    }));
  }

  /** Returns null when the name is empty or already exists. */
  function addSkill(name: string): Skill | null {
    const trimmed = name.trim();
    if (trimmed === '') {
      return null;
    }
    const duplicate = data.skills.some(
      (skill) => skill.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (duplicate) {
      return null;
    }

    const skill: Skill = {
      id: uuidv4(),
      name: trimmed,
      level: 1,
      updatedAt: new Date().toISOString(),
    };
    setData((current) => ({ ...current, skills: [...current.skills, skill] }));
    return skill;
  }

  function deleteSkill(id: string): void {
    setData((current) => ({
      ...current,
      skills: current.skills.filter((skill) => skill.id !== id),
    }));
  }

  /* ----------------------------- Preferences ----------------------------- */

  function updatePreferences(changes: Partial<UserPreferences>): void {
    setData((current) => ({
      ...current,
      preferences: { ...current.preferences, ...changes },
    }));
  }

  /** Used by the import feature after the JSON has been validated. */
  function replaceAllData(next: AppData): void {
    setData(next);
  }

  function resetAllData(): void {
    clearStoredData();
    setData(createDefaultData());
  }

  function getSnapshot(): AppData {
    return structuredClone(data);
  }

  const value: AppContextValue = {
    tasks: data.tasks,
    projects: data.projects,
    topics: data.topics,
    skills: data.skills,
    preferences: data.preferences,
    lastSavedAt,
    storageError,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompleted,
    addProject,
    updateProject,
    deleteProject,
    addTopic,
    updateTopic,
    deleteTopic,
    startLearningPlan,
    resumeLearningPlan,
    pauseLearningPlan,
    stopLearningPlan,
    toggleLearningStep,
    updateSkillLevel,
    addSkill,
    deleteSkill,
    updatePreferences,
    replaceAllData,
    resetAllData,
    getSnapshot,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (context === null) {
    throw new Error('useApp must be used inside an AppProvider.');
  }
  return context;
}
