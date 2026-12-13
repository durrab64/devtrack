import type {
  LearningPhase,
  LearningStatus,
  LearningTopic,
  LearningTrack,
} from '../types';
import { getLearningPlan, getLearningPlanProgress } from '../services/learningPlans';
import { LEARNING_PHASES } from '../services/seedData';

/**
 * Learning progress helpers.
 * A topic counts as fully complete only when its stored status is `completed`,
 * but an active learning plan contributes its completed steps to the percentage
 * so the roadmap reflects real work without auto-completing the topic.
 */

function topicCompletionFraction(topic: LearningTopic): number {
  if (topic.status === 'completed') {
    return 1;
  }
  if (topic.learningPlan === null) {
    return 0;
  }

  const plan = getLearningPlan(topic);
  const progress = getLearningPlanProgress(
    plan,
    topic.learningPlan.completedStepKeys,
  );
  return progress.totalSteps === 0
    ? 0
    : progress.completedSteps / progress.totalSteps;
}

function toPercent(
  topics: LearningTopic[],
  completed: number,
): number {
  if (topics.length === 0) {
    return 0;
  }
  const fraction = topics.reduce(
    (sum, topic) => sum + topicCompletionFraction(topic),
    0,
  );
  const percent = Math.round((fraction / topics.length) * 100);
  return completed < topics.length ? Math.min(99, percent) : 100;
}

export interface TopicProgress {
  total: number;
  completed: number;
  percent: number;
}

export function getTopicsForPhase(
  topics: LearningTopic[],
  phaseId: number,
): LearningTopic[] {
  return topics.filter((topic) => topic.phaseId === phaseId);
}

export function getPhaseProgress(
  topics: LearningTopic[],
  phaseId: number,
): TopicProgress {
  const phaseTopics = getTopicsForPhase(topics, phaseId);
  const completed = phaseTopics.filter(
    (topic) => topic.status === 'completed',
  ).length;

  return {
    total: phaseTopics.length,
    completed,
    percent: toPercent(phaseTopics, completed),
  };
}

export function getOverallLearningProgress(
  topics: LearningTopic[],
): TopicProgress {
  const completed = topics.filter(
    (topic) => topic.status === 'completed',
  ).length;

  return {
    total: topics.length,
    completed,
    percent: toPercent(topics, completed),
  };
}

/** The first phase that still has an unfinished topic. */
export function getCurrentPhase(topics: LearningTopic[]): LearningPhase | null {
  return (
    LEARNING_PHASES.find((phase) =>
      getTopicsForPhase(topics, phase.id).some(
        (topic) => topic.status !== 'completed',
      ),
    ) ?? null
  );
}

/** Number of topics in each learning status, used in the roadmap header. */
export function countByLearningStatus(
  topics: LearningTopic[],
): Record<LearningStatus, number> {
  return {
    'not-started': topics.filter((topic) => topic.status === 'not-started')
      .length,
    learning: topics.filter((topic) => topic.status === 'learning').length,
    practicing: topics.filter((topic) => topic.status === 'practicing').length,
    completed: topics.filter((topic) => topic.status === 'completed').length,
  };
}

/** Progress for one curriculum track (core, advanced or optional). */
export function getTrackProgress(
  topics: LearningTopic[],
  track: LearningTrack,
): TopicProgress {
  const trackTopics = topics.filter((topic) => topic.track === track);
  const completed = trackTopics.filter(
    (topic) => topic.status === 'completed',
  ).length;

  return {
    total: trackTopics.length,
    completed,
    percent: toPercent(trackTopics, completed),
  };
}

/**
 * The next sensible topic to study: an incomplete, non-optional topic whose
 * prerequisites are all complete. If nothing is unblocked, falls back to the
 * first incomplete non-optional topic. Optional work never blocks the core path.
 */
export function getNextRecommendedTopic(
  topics: LearningTopic[],
): LearningTopic | null {
  const completedKeys = new Set(
    topics
      .filter((topic) => topic.status === 'completed')
      .map((topic) => (topic.key !== '' ? topic.key : topic.id)),
  );
  const candidates = topics.filter(
    (topic) => topic.status !== 'completed' && topic.track !== 'optional',
  );

  const unblocked = candidates.find((topic) =>
    topic.prerequisites.every((key) => completedKeys.has(key)),
  );

  return unblocked ?? candidates[0] ?? null;
}

/** Human-readable prerequisite names, falling back to the stored key. */
export function getPrerequisiteLabels(
  topic: LearningTopic,
  topics: LearningTopic[],
): string[] {
  const byKey = new Map(
    topics
      .filter((item) => item.key !== '')
      .map((item) => [item.key, item.name]),
  );

  return topic.prerequisites.map((key) => byKey.get(key) ?? key);
}
