import { v4 as uuidv4 } from 'uuid';
import type {
  AppData,
  Difficulty,
  LearningPlanState,
  LearningPlanStatus,
  LearningResource,
  LearningStatus,
  LearningTaskLink,
  LearningTopic,
  LearningTopicType,
  LearningTrack,
  Priority,
  Project,
  ProjectStatus,
  Skill,
  SkillLevel,
  Task,
  TaskCategory,
  TaskStatus,
  Theme,
  UserPreferences,
} from '../types';
import { APP_VERSION } from '../utils/appConstants';
import { isSafeHttpUrl } from '../utils/url';
import { CURRICULUM_VERSION, mergeCurriculum } from './curriculum';
import { LEARNING_PHASES, createDefaultPreferences } from './seedData';

/**
 * Validation and normalisation for data loaded from LocalStorage or imported
 * from a JSON backup.
 *
 * We treat stored data as `unknown` first, then rebuild typed objects. This is
 * the safest way to handle data that may have been edited or corrupted.
 */

const PRIORITIES: readonly Priority[] = ['low', 'medium', 'high', 'urgent'];
const TASK_STATUSES: readonly TaskStatus[] = [
  'not-started',
  'in-progress',
  'completed',
];
const CATEGORIES: readonly TaskCategory[] = [
  'programming',
  'frontend',
  'backend',
  'database',
  'devops',
  'computer-science',
  'personal',
  'university',
  'other',
];
const PROJECT_STATUSES: readonly ProjectStatus[] = [
  'planning',
  'active',
  'on-hold',
  'completed',
];
const LEARNING_STATUSES: readonly LearningStatus[] = [
  'not-started',
  'learning',
  'practicing',
  'completed',
];
const DIFFICULTIES: readonly Difficulty[] = [
  'beginner',
  'intermediate',
  'advanced',
];
const TRACKS: readonly LearningTrack[] = ['core', 'advanced', 'optional'];
const TOPIC_TYPES: readonly LearningTopicType[] = ['learning', 'project'];
const THEMES: readonly Theme[] = ['dark', 'light'];
const LEARNING_PLAN_STATUSES: readonly LearningPlanStatus[] = [
  'active',
  'paused',
  'stopped',
  'completed',
];

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHASE_IDS = LEARNING_PHASES.map((phase) => phase.id);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asTrimmedString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.trim() : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function asDateOnly(value: unknown): string | null {
  if (typeof value !== 'string' || !DATE_ONLY_PATTERN.test(value)) {
    return null;
  }
  return Number.isNaN(Date.parse(`${value}T00:00:00`)) ? null : value;
}

function asTime(value: unknown): string | null {
  return typeof value === 'string' && TIME_PATTERN.test(value) ? value : null;
}

function asTimestamp(value: unknown, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback;
  }
  return Number.isNaN(Date.parse(value)) ? fallback : value;
}

function asNullableTimestamp(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  return Number.isNaN(Date.parse(value)) ? null : value;
}

function asStringKeys(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const keys = value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item !== '');
  return [...new Set(keys)];
}

function toLearningTaskLink(value: unknown): LearningTaskLink | null {
  if (!isRecord(value) || typeof value.topicId !== 'string') {
    return null;
  }

  const topicId = value.topicId.trim();
  const moduleKey = asTrimmedString(value.moduleKey);
  const subtopicKey = asTrimmedString(value.subtopicKey);
  if (topicId === '' || moduleKey === '' || subtopicKey === '') {
    return null;
  }

  const rawUrl = asTrimmedString(value.resourceUrl);
  const resourceUrl = isSafeHttpUrl(rawUrl) ? rawUrl : null;
  const rawTitle = asTrimmedString(value.resourceTitle);

  return {
    topicId,
    topicKey: asTrimmedString(value.topicKey),
    topicName: asTrimmedString(value.topicName),
    moduleKey,
    moduleTitle: asTrimmedString(value.moduleTitle),
    subtopicKey,
    subtopicTitle: asTrimmedString(value.subtopicTitle),
    completionCriteria: asString(value.completionCriteria),
    estimatedMinutes:
      typeof value.estimatedMinutes === 'number' &&
      Number.isFinite(value.estimatedMinutes) &&
      value.estimatedMinutes >= 0
        ? Math.round(value.estimatedMinutes)
        : 0,
    resourceUrl,
    resourceTitle:
      resourceUrl !== null && rawTitle !== '' ? rawTitle.slice(0, 200) : null,
  };
}

function toLearningPlanState(value: unknown): LearningPlanState | null {
  if (!isRecord(value)) {
    return null;
  }

  const now = new Date().toISOString();

  return {
    status: oneOf(value.status, LEARNING_PLAN_STATUSES, 'active'),
    startedAt: asTimestamp(value.startedAt, now),
    pausedAt: asNullableTimestamp(value.pausedAt),
    stoppedAt: asNullableTimestamp(value.stoppedAt),
    completedAt: asNullableTimestamp(value.completedAt),
    completedStepKeys: asStringKeys(value.completedStepKeys),
    generatedTaskKeys: asStringKeys(value.generatedTaskKeys),
  };
}

/** Reads a value only when it is one of the allowed strings. */
function oneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  if (typeof value === 'string' && allowed.includes(value as T)) {
    return value as T;
  }
  return fallback;
}

function toTask(value: unknown): Task | null {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.title !== 'string' ||
    value.title.trim() === ''
  ) {
    return null;
  }

  const now = new Date().toISOString();
  const tags = Array.isArray(value.tags)
    ? value.tags.filter((tag): tag is string => typeof tag === 'string')
    : [];

  return {
    id: value.id,
    title: value.title.trim(),
    description: asString(value.description),
    category: oneOf(value.category, CATEGORIES, 'other'),
    priority: oneOf(value.priority, PRIORITIES, 'medium'),
    status: oneOf(value.status, TASK_STATUSES, 'not-started'),
    dueDate: asDateOnly(value.dueDate),
    dueTime: asTime(value.dueTime),
    tags,
    projectId:
      typeof value.projectId === 'string' && value.projectId.length > 0
        ? value.projectId
        : null,
    learningTask: toLearningTaskLink(value.learningTask),
    createdAt: asTimestamp(value.createdAt, now),
    updatedAt: asTimestamp(value.updatedAt, now),
    completedAt:
      typeof value.completedAt === 'string'
        ? asTimestamp(value.completedAt, now)
        : null,
  };
}

function toProject(value: unknown): Project | null {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.title !== 'string' ||
    value.title.trim() === ''
  ) {
    return null;
  }

  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const startDate = asDateOnly(value.startDate) ?? today;
  const targetDate = asDateOnly(value.targetDate) ?? startDate;

  return {
    id: value.id,
    title: value.title.trim(),
    description: asString(value.description),
    startDate,
    targetDate,
    status: oneOf(value.status, PROJECT_STATUSES, 'planning'),
    createdAt: asTimestamp(value.createdAt, now),
    updatedAt: asTimestamp(value.updatedAt, now),
  };
}

function toResource(value: unknown): LearningResource | null {
  if (!isRecord(value) || typeof value.url !== 'string') {
    return null;
  }
  const url = value.url.trim();
  if (!isSafeHttpUrl(url)) {
    return null;
  }
  const title = asTrimmedString(value.title) || url;

  return {
    id: typeof value.id === 'string' ? value.id : uuidv4(),
    title,
    url,
  };
}

function toTopic(value: unknown): LearningTopic | null {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    value.name.trim() === ''
  ) {
    return null;
  }

  const phaseId =
    typeof value.phaseId === 'number' && PHASE_IDS.includes(value.phaseId)
      ? value.phaseId
      : 1;

  const resources = Array.isArray(value.resources)
    ? value.resources
        .map(toResource)
        .filter((resource): resource is LearningResource => resource !== null)
    : [];

  const prerequisites = Array.isArray(value.prerequisites)
    ? value.prerequisites
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => item !== '')
    : [];

  return {
    id: value.id,
    key: asTrimmedString(value.key),
    phaseId,
    name: value.name.trim(),
    description: asString(value.description),
    difficulty: oneOf(value.difficulty, DIFFICULTIES, 'beginner'),
    status: oneOf(value.status, LEARNING_STATUSES, 'not-started'),
    priority: oneOf(value.priority, PRIORITIES, 'medium'),
    track: oneOf(value.track, TRACKS, 'core'),
    type: oneOf(value.type, TOPIC_TYPES, 'learning'),
    prerequisites,
    exercise: asString(value.exercise),
    completionCriteria: asString(value.completionCriteria),
    estimatedHours:
      typeof value.estimatedHours === 'number' &&
      Number.isFinite(value.estimatedHours) &&
      value.estimatedHours >= 0
        ? Math.round(value.estimatedHours)
        : null,
    startDate: asDateOnly(value.startDate),
    completedAt: asDateOnly(value.completedAt),
    notes: asString(value.notes),
    resources,
    learningPlan: toLearningPlanState(value.learningPlan),
  };
}

function toSkill(value: unknown): Skill | null {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    value.name.trim() === ''
  ) {
    return null;
  }

  const rawLevel =
    typeof value.level === 'number' && Number.isFinite(value.level)
      ? Math.round(value.level)
      : 1;
  const level = Math.min(5, Math.max(1, rawLevel)) as SkillLevel;

  return {
    id: value.id,
    name: value.name.trim(),
    level,
    updatedAt: asTimestamp(value.updatedAt, new Date().toISOString()),
  };
}

function toPreferences(value: unknown): UserPreferences {
  const defaults = createDefaultPreferences();
  if (!isRecord(value)) {
    return defaults;
  }

  const displayName = asTrimmedString(value.displayName);
  return {
    theme: oneOf(value.theme, THEMES, defaults.theme),
    displayName:
      displayName === '' ? defaults.displayName : displayName.slice(0, 40),
    sidebarCollapsed: asBoolean(
      value.sidebarCollapsed,
      defaults.sidebarCollapsed,
    ),
    defaultTaskPriority: oneOf(
      value.defaultTaskPriority,
      PRIORITIES,
      defaults.defaultTaskPriority,
    ),
    defaultTaskCategory: oneOf(
      value.defaultTaskCategory,
      CATEGORIES,
      defaults.defaultTaskCategory,
    ),
    showCompletedInToday: asBoolean(
      value.showCompletedInToday,
      defaults.showCompletedInToday,
    ),
  };
}

export interface AppDataParseResult {
  data: AppData | null;
  error: string | null;
  /** Number of individual entries that were discarded during normalisation. */
  skipped: number;
}

export function parseAppDataJson(raw: string): AppDataParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { data: null, error: 'The file is not valid JSON.', skipped: 0 };
  }

  if (!isRecord(parsed)) {
    return { data: null, error: 'The file does not contain an object.', skipped: 0 };
  }

  if (parsed.app !== 'devtrack') {
    return {
      data: null,
      error: 'This file is not a DevTrack backup.',
      skipped: 0,
    };
  }

  if (typeof parsed.version !== 'number' || parsed.version !== APP_VERSION) {
    return {
      data: null,
      error: 'This backup was created by an unsupported version of DevTrack.',
      skipped: 0,
    };
  }

  if (
    !Array.isArray(parsed.tasks) ||
    !Array.isArray(parsed.projects) ||
    !Array.isArray(parsed.topics) ||
    !Array.isArray(parsed.skills)
  ) {
    return {
      data: null,
      error: 'The backup is missing one or more required data sections.',
      skipped: 0,
    };
  }

  const tasks = parsed.tasks
    .map(toTask)
    .filter((task): task is Task => task !== null);
  const projects = parsed.projects
    .map(toProject)
    .filter((project): project is Project => project !== null);
  const topics = parsed.topics
    .map(toTopic)
    .filter((topic): topic is LearningTopic => topic !== null);
  const skills = parsed.skills
    .map(toSkill)
    .filter((skill): skill is Skill => skill !== null);

  const storedCurriculumVersion =
    typeof parsed.curriculumVersion === 'number' &&
    Number.isFinite(parsed.curriculumVersion)
      ? Math.max(0, Math.floor(parsed.curriculumVersion))
      : 0;
  const mergedTopics = mergeCurriculum(topics, storedCurriculumVersion);

  // Tasks pointing at a project that no longer exists become standalone tasks.
  const projectIds = new Set(projects.map((project) => project.id));
  const cleanedTasks = tasks.map((task) =>
    task.projectId !== null && !projectIds.has(task.projectId)
      ? { ...task, projectId: null }
      : task,
  );

  const skipped =
    parsed.tasks.length -
    tasks.length +
    (parsed.projects.length - projects.length) +
    (parsed.topics.length - topics.length) +
    (parsed.skills.length - skills.length);

  return {
    data: {
      app: 'devtrack',
      version: APP_VERSION,
      curriculumVersion: CURRICULUM_VERSION,
      tasks: cleanedTasks,
      projects,
      topics: mergedTopics.topics,
      skills,
      preferences: toPreferences(parsed.preferences),
    },
    error: null,
    skipped,
  };
}
