import type {
  Difficulty,
  LearningPlanStatus,
  LearningStatus,
  LearningTopicType,
  LearningTrack,
  Priority,
  ProjectStatus,
  SkillLevel,
  TaskCategory,
  TaskFilter,
  TaskSort,
  TaskStatus,
} from '../types';

/**
 * Human-readable labels and dropdown options.
 * Entries are stored as short slugs in LocalStorage, and the UI displays
 * the labels from these objects. This keeps data stable if a label changes.
 */

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

export const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

/** Used when sorting tasks by priority (urgent first). */
export const PRIORITY_WEIGHT: Record<Priority, number> = {
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4,
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  'not-started': 'Not started',
  'in-progress': 'In progress',
  completed: 'Completed',
};

export const TASK_STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'not-started', label: 'Not started' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  programming: 'Programming',
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Database',
  devops: 'DevOps',
  'computer-science': 'Computer Science',
  personal: 'Personal',
  university: 'University',
  other: 'Other',
};

export const CATEGORY_OPTIONS: { value: TaskCategory; label: string }[] = [
  { value: 'programming', label: 'Programming' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
  { value: 'database', label: 'Database' },
  { value: 'devops', label: 'DevOps' },
  { value: 'computer-science', label: 'Computer Science' },
  { value: 'personal', label: 'Personal' },
  { value: 'university', label: 'University' },
  { value: 'other', label: 'Other' },
];

export const TASK_FILTER_OPTIONS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'learning', label: 'Learning' },
  { value: 'completed', label: 'Completed' },
  { value: 'high', label: 'High priority' },
];

export const TASK_SORT_OPTIONS: { value: TaskSort; label: string }[] = [
  { value: 'due-asc', label: 'Due date (soonest)' },
  { value: 'priority-desc', label: 'Priority (highest)' },
  { value: 'created-desc', label: 'Newest first' },
  { value: 'title-asc', label: 'Alphabetical' },
];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: 'Planning',
  active: 'Active',
  'on-hold': 'On hold',
  completed: 'Completed',
};

export const PROJECT_STATUS_OPTIONS: { value: ProjectStatus; label: string }[] =
  [
    { value: 'planning', label: 'Planning' },
    { value: 'active', label: 'Active' },
    { value: 'on-hold', label: 'On hold' },
    { value: 'completed', label: 'Completed' },
  ];

export const LEARNING_STATUS_LABELS: Record<LearningStatus, string> = {
  'not-started': 'Not started',
  learning: 'Learning',
  practicing: 'Practicing',
  completed: 'Completed',
};

export const LEARNING_STATUS_OPTIONS: {
  value: LearningStatus;
  label: string;
}[] = [
  { value: 'not-started', label: 'Not started' },
  { value: 'learning', label: 'Learning' },
  { value: 'practicing', label: 'Practicing' },
  { value: 'completed', label: 'Completed' },
];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const TRACK_LABELS: Record<LearningTrack, string> = {
  core: 'Core',
  advanced: 'Advanced',
  optional: 'Optional',
};

export const TRACK_OPTIONS: { value: LearningTrack; label: string }[] = [
  { value: 'core', label: 'Core' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'optional', label: 'Optional' },
];

export const TOPIC_TYPE_LABELS: Record<LearningTopicType, string> = {
  learning: 'Learning',
  project: 'Practical project',
};

export const LEARNING_PLAN_STATUS_LABELS: Record<LearningPlanStatus, string> = {
  active: 'In progress',
  paused: 'Paused',
  stopped: 'Stopped',
  completed: 'Completed',
};

export const TOPIC_TYPE_OPTIONS: { value: LearningTopicType; label: string }[] =
  [
    { value: 'learning', label: 'Learning' },
    { value: 'project', label: 'Practical project' },
  ];

export const DIFFICULTY_OPTIONS: { value: Difficulty; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export const SKILL_LEVELS: {
  level: SkillLevel;
  label: string;
  shortLabel: string;
}[] = [
  { level: 1, label: 'Beginner', shortLabel: 'Beginner' },
  { level: 2, label: 'Basic Understanding', shortLabel: 'Basic' },
  { level: 3, label: 'Intermediate', shortLabel: 'Intermediate' },
  { level: 4, label: 'Advanced', shortLabel: 'Advanced' },
  { level: 5, label: 'Proficient', shortLabel: 'Proficient' },
];

export function getSkillLevelLabel(level: SkillLevel): string {
  return SKILL_LEVELS.find((item) => item.level === level)?.label ?? 'Beginner';
}

/** Rotates through messages so the dashboard has a stable daily message. */
export const MOTIVATIONAL_MESSAGES = [
  'Small steps every day compound into serious skill.',
  'Build the foundation first. Speed comes later.',
  'Read the docs, write the code, ship the feature.',
  'Consistency beats intensity when you are learning.',
  'One focused hour is worth more than five distracted ones.',
  'Every bug you fix teaches you something no tutorial can.',
  'Your future self is counting on today’s work.',
];
