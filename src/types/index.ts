/**
 * All shared TypeScript types live here.
 *
 * Keeping the data model in one file makes it easy to see how tasks,
 * projects, learning topics and skills relate to each other.
 */

/** The app supports two color themes. */
export type Theme = 'dark' | 'light';

/* -------------------------------------------------------------------------- */
/*                                   Tasks                                    */
/* -------------------------------------------------------------------------- */

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskStatus = 'not-started' | 'in-progress' | 'completed';

export type TaskCategory =
  | 'programming'
  | 'frontend'
  | 'backend'
  | 'database'
  | 'devops'
  | 'computer-science'
  | 'personal'
  | 'university'
  | 'other';

/**
 * A stable link from a generated task back to its roadmap learning plan.
 * The titles are snapshots so the task still renders sensibly if the topic is
 * later deleted; the current topic name is preferred while it exists.
 */
export interface LearningTaskLink {
  topicId: string;
  topicKey: string;
  topicName: string;
  moduleKey: string;
  moduleTitle: string;
  subtopicKey: string;
  subtopicTitle: string;
  completionCriteria: string;
  estimatedMinutes: number;
  resourceUrl: string | null;
  resourceTitle: string | null;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: Priority;
  status: TaskStatus;
  /** Date-only string in `YYYY-MM-DD` format, or null when there is no due date. */
  dueDate: string | null;
  /** Time-only string in `HH:mm` format, or null when there is no due time. */
  dueTime: string | null;
  tags: string[];
  /** The project this task belongs to, or null for standalone tasks. */
  projectId: string | null;
  /** Set only for tasks generated from a roadmap learning plan. */
  learningTask: LearningTaskLink | null;
  /** Full ISO timestamp. */
  createdAt: string;
  /** Full ISO timestamp. */
  updatedAt: string;
  /** Full ISO timestamp set when the task is completed, otherwise null. */
  completedAt: string | null;
}

/** The fields a user can edit. IDs and timestamps are managed by the app. */
export type TaskInput = Omit<
  Task,
  'id' | 'createdAt' | 'updatedAt' | 'completedAt'
>;

export type TaskFilter =
  | 'all'
  | 'today'
  | 'upcoming'
  | 'overdue'
  | 'learning'
  | 'completed'
  | 'high';

export type TaskSort =
  | 'due-asc'
  | 'priority-desc'
  | 'created-desc'
  | 'title-asc';

/* -------------------------------------------------------------------------- */
/*                                  Projects                                  */
/* -------------------------------------------------------------------------- */

export type ProjectStatus = 'planning' | 'active' | 'on-hold' | 'completed';

export interface Project {
  id: string;
  title: string;
  description: string;
  /** Date-only string in `YYYY-MM-DD` format. */
  startDate: string;
  /** Date-only string in `YYYY-MM-DD` format. */
  targetDate: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

/** The fields a user can edit on a project. */
export type ProjectInput = Omit<
  Project,
  'id' | 'createdAt' | 'updatedAt'
>;

/* -------------------------------------------------------------------------- */
/*                              Learning roadmap                              */
/* -------------------------------------------------------------------------- */

export type LearningStatus =
  | 'not-started'
  | 'learning'
  | 'practicing'
  | 'completed';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

/** Core topics are required; advanced topics deepen them; optional topics are not prerequisites. */
export type LearningTrack = 'core' | 'advanced' | 'optional';

/** Projects are tracked like topics but displayed as practical work. */
export type LearningTopicType = 'learning' | 'project';

/** A practical project that belongs to a phase. */
export interface LearningPhaseProject {
  key: string;
  name: string;
  description: string;
  deliverable: string;
  criteria: string;
  estimatedHours: number;
}

/** Phases are fixed app content, so they are not stored in LocalStorage. */
export interface LearningPhase {
  id: number;
  title: string;
  description: string;
  /** Phase titles that should be studied first. */
  prerequisites: string[];
  objectives: string[];
  /** Clearly an estimate, not a deadline. */
  estimatedHours: number;
  projects: LearningPhaseProject[];
  completionCriteria: string[];
}

export interface LearningResource {
  id: string;
  title: string;
  url: string;
}

export type LearningPlanStatus = 'active' | 'paused' | 'stopped' | 'completed';

/**
 * Stored progress for one topic's learning plan. The plan content itself is
 * built-in app content; only this state is persisted in LocalStorage.
 */
export interface LearningPlanState {
  status: LearningPlanStatus;
  /** Full ISO timestamp. */
  startedAt: string;
  pausedAt: string | null;
  stoppedAt: string | null;
  completedAt: string | null;
  /** Stable `moduleKey:subtopicKey` identifiers the user has completed. */
  completedStepKeys: string[];
  /**
   * Step keys that already have a generated task. This prevents repeat
   * activations from creating duplicates and keeps a deliberately deleted task
   * from being recreated behind the user's back.
   */
  generatedTaskKeys: string[];
}

export interface LearningPlanSubtopic {
  key: string;
  title: string;
  explanation: string;
  criteria: string;
  estimatedMinutes: number;
  exercise: string;
}

export interface LearningPlanModule {
  key: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  exercise: string;
  miniProject: string | null;
  subtopics: LearningPlanSubtopic[];
}

export interface LearningPlan {
  topicKey: string;
  overview: string;
  whyItMatters: string;
  modules: LearningPlanModule[];
  commonMistakes: string[];
  resources: LearningResource[];
  estimatedMinutes: number;
}

export interface LearningPlanStepRef {
  key: string;
  moduleKey: string;
  moduleTitle: string;
  subtopicKey: string;
  subtopicTitle: string;
}

export interface LearningPlanProgress {
  totalSteps: number;
  completedSteps: number;
  percent: number;
  currentStep: LearningPlanStepRef | null;
}

export interface LearningTopic {
  id: string;
  /**
   * Stable curriculum key. Seed topics use a permanent key; topics created by
   * the user have an empty key. The key makes the curriculum merge idempotent.
   */
  key: string;
  phaseId: number;
  name: string;
  description: string;
  difficulty: Difficulty;
  status: LearningStatus;
  priority: Priority;
  track: LearningTrack;
  type: LearningTopicType;
  /** Stable keys of topics that should be studied first. */
  prerequisites: string[];
  exercise: string;
  completionCriteria: string;
  /** Clearly an estimate, not a deadline. */
  estimatedHours: number | null;
  /** Date-only string in `YYYY-MM-DD` format, or null. */
  startDate: string | null;
  /** Date-only string in `YYYY-MM-DD` format, or null. */
  completedAt: string | null;
  notes: string;
  resources: LearningResource[];
  /** Null until the user starts the generated learning plan. */
  learningPlan: LearningPlanState | null;
}

/** A new topic needs all fields except the generated ID. */
export type LearningTopicInput = Omit<LearningTopic, 'id'>;

/* -------------------------------------------------------------------------- */
/*                                   Skills                                   */
/* -------------------------------------------------------------------------- */

/** Five self-assessed proficiency levels. */
export type SkillLevel = 1 | 2 | 3 | 4 | 5;

export interface Skill {
  id: string;
  name: string;
  level: SkillLevel;
  /** Full ISO timestamp of the last manual update. */
  updatedAt: string;
}

/* -------------------------------------------------------------------------- */
/*                             Preferences & data                             */
/* -------------------------------------------------------------------------- */

export interface UserPreferences {
  theme: Theme;
  displayName: string;
  /** Desktop sidebar collapsed into icon-only mode. */
  sidebarCollapsed: boolean;
  defaultTaskPriority: Priority;
  defaultTaskCategory: TaskCategory;
  /** Whether the Today page includes tasks that were already completed. */
  showCompletedInToday: boolean;
}

/** The entire persisted application state. */
export interface AppData {
  /** Identifies a DevTrack backup during import validation. */
  app: 'devtrack';
  version: number;
  /**
   * Version of the built-in curriculum that has been merged into `topics`.
   * Missing in older saved data, which is treated as version 0.
   */
  curriculumVersion: number;
  tasks: Task[];
  projects: Project[];
  topics: LearningTopic[];
  skills: Skill[];
  preferences: UserPreferences;
}

/** A small derived summary used by stat cards and progress bars. */
export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
}

export interface ProjectProgress {
  totalTasks: number;
  completedTasks: number;
  percent: number;
}
