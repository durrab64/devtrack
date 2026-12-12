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

/** Phases are fixed app content, so they are not stored in LocalStorage. */
export interface LearningPhase {
  id: number;
  title: string;
  description: string;
}

export interface LearningResource {
  id: string;
  title: string;
  url: string;
}

export interface LearningTopic {
  id: string;
  phaseId: number;
  name: string;
  description: string;
  difficulty: Difficulty;
  status: LearningStatus;
  priority: Priority;
  /** Date-only string in `YYYY-MM-DD` format, or null. */
  startDate: string | null;
  /** Date-only string in `YYYY-MM-DD` format, or null. */
  completedAt: string | null;
  notes: string;
  resources: LearningResource[];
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
