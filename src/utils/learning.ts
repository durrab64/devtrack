import type { LearningPhase, LearningStatus, LearningTopic } from '../types';
import { LEARNING_PHASES } from '../services/seedData';

/**
 * Learning progress helpers.
 * A topic only counts as complete when its stored status is `completed`.
 * Nothing here changes data — these functions only read it.
 */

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
    percent:
      phaseTopics.length === 0
        ? 0
        : Math.round((completed / phaseTopics.length) * 100),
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
    percent:
      topics.length === 0 ? 0 : Math.round((completed / topics.length) * 100),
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
