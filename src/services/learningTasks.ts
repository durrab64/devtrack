import type {
  LearningPlan,
  LearningPlanModule,
  LearningPlanState,
  LearningPlanSubtopic,
  LearningTopic,
  Task,
  TaskCategory,
} from '../types';
import { getLearningPlan, getLearningPlanProgress, getPlanStepKey } from './learningPlans';

/**
 * Pure helpers that turn learning-plan steps into Tasks and keep both sides of
 * the link in sync. Keeping the logic here makes the context actions small and
 * the behaviour easy to reason about.
 */

const PHASE_CATEGORIES: Record<number, TaskCategory> = {
  1: 'programming',
  2: 'computer-science',
  3: 'backend',
  4: 'frontend',
  5: 'frontend',
  6: 'backend',
  7: 'database',
  8: 'backend',
  9: 'backend',
  10: 'frontend',
  11: 'backend',
  12: 'devops',
  13: 'computer-science',
  14: 'computer-science',
  15: 'devops',
};

export function getLearningTaskId(
  topicId: string,
  moduleKey: string,
  subtopicKey: string,
): string {
  return `learn-${topicId}-${moduleKey}-${subtopicKey}`.replace(
    /[^a-zA-Z0-9_-]/g,
    '-',
  );
}

function truncate(value: string, maxLength: number): string {
  return value.length <= maxLength
    ? value
    : `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

function buildLearningTask(
  topic: LearningTopic,
  module: LearningPlanModule,
  subtopic: LearningPlanSubtopic,
  plan: LearningPlan,
  now: string,
): Task {
  const resource = plan.resources[0] ?? null;

  return {
    id: getLearningTaskId(topic.id, module.key, subtopic.key),
    title: truncate(`${topic.name}: ${subtopic.title}`, 120),
    description: [
      `From the "${topic.name}" learning plan.`,
      `Module: ${module.title}`,
      '',
      subtopic.explanation,
      '',
      `Completion criteria: ${subtopic.criteria}`,
      `Estimated effort: ~${subtopic.estimatedMinutes} minutes.`,
    ].join('\n'),
    category: PHASE_CATEGORIES[topic.phaseId] ?? 'programming',
    priority: topic.priority,
    status: 'not-started',
    dueDate: null,
    dueTime: null,
    tags: ['learning-plan', `phase-${topic.phaseId}`],
    projectId: null,
    learningTask: {
      topicId: topic.id,
      topicKey: topic.key,
      topicName: topic.name,
      moduleKey: module.key,
      moduleTitle: module.title,
      subtopicKey: subtopic.key,
      subtopicTitle: subtopic.title,
      completionCriteria: subtopic.criteria,
      estimatedMinutes: subtopic.estimatedMinutes,
      resourceUrl: resource?.url ?? null,
      resourceTitle: resource?.title ?? null,
    },
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  };
}

/**
 * Creates one task per plan step, skipping steps that already produced a task.
 * `generatedTaskKeys` is stored in the plan state so a task the user deleted is
 * never recreated behind their back.
 */
export function createLearningTasks(
  topic: LearningTopic,
  plan: LearningPlan,
  state: LearningPlanState,
  existingTasks: Task[],
  now: string,
): { tasks: Task[]; generatedTaskKeys: string[] } {
  const existingIds = new Set(existingTasks.map((task) => task.id));
  const generated = new Set(state.generatedTaskKeys);
  const tasks: Task[] = [];

  for (const module of plan.modules) {
    for (const subtopic of module.subtopics) {
      const stepKey = getPlanStepKey(module.key, subtopic.key);
      if (generated.has(stepKey)) {
        continue;
      }

      const task = buildLearningTask(topic, module, subtopic, plan, now);
      if (!existingIds.has(task.id)) {
        tasks.push(task);
        existingIds.add(task.id);
      }
      generated.add(stepKey);
    }
  }

  return { tasks, generatedTaskKeys: [...generated] };
}

/**
 * Applies one checkbox change to a topic's plan and derives the topic and plan
 * status. The parent topic is completed only when every step is complete.
 */
export function setStepCompleted(
  topic: LearningTopic,
  plan: LearningPlan,
  moduleKey: string,
  subtopicKey: string,
  completed: boolean,
  now: string,
  today: string,
): LearningTopic {
  const state: LearningPlanState | null = topic.learningPlan;
  if (state === null) {
    return topic;
  }

  const key = getPlanStepKey(moduleKey, subtopicKey);
  const steps = new Set(state.completedStepKeys);
  if (completed) {
    steps.add(key);
  } else {
    steps.delete(key);
  }

  const progress = getLearningPlanProgress(plan, [...steps]);
  const allComplete =
    progress.totalSteps > 0 && progress.completedSteps === progress.totalSteps;
  const wasCompleted =
    topic.status === 'completed' || state.status === 'completed';

  let status = topic.status;
  let completedAt = topic.completedAt;
  let planStatus = state.status;
  let planCompletedAt = state.completedAt;

  if (allComplete) {
    status = 'completed';
    completedAt = today;
    planStatus = 'completed';
    planCompletedAt = now;
  } else if (wasCompleted) {
    status = 'learning';
    completedAt = null;
    planStatus = 'active';
    planCompletedAt = null;
  }

  return {
    ...topic,
    status,
    completedAt,
    startDate:
      status === 'learning' && topic.startDate === null
        ? today
        : topic.startDate,
    learningPlan: {
      ...state,
      status: planStatus,
      completedAt: planCompletedAt,
      completedStepKeys: [...steps],
    },
  };
}

/** Mirrors a generated task's completion state into its learning-plan step. */
export function applyTaskCompletionToTopics(
  topics: LearningTopic[],
  topicId: string,
  moduleKey: string,
  subtopicKey: string,
  completed: boolean,
  now: string,
  today: string,
): LearningTopic[] {
  let changed = false;
  const next = topics.map((topic) => {
    if (topic.id !== topicId || topic.learningPlan === null) {
      return topic;
    }
    changed = true;
    return setStepCompleted(
      topic,
      getLearningPlan(topic),
      moduleKey,
      subtopicKey,
      completed,
      now,
      today,
    );
  });
  return changed ? next : topics;
}
