import {
  eachDayOfInterval,
  eachMonthOfInterval,
  format,
  isSameMonth,
  isValid,
  parseISO,
  startOfMonth,
  subDays,
  subMonths,
} from 'date-fns';
import type { LearningTopic, Task } from '../types';
import { CATEGORY_LABELS } from './constants';
import { timestampIsOnDay } from './date';
import { LEARNING_PHASES } from '../services/seedData';

/**
 * Chart-friendly data derived from stored tasks and topics.
 * No fake numbers: every value here comes from user data.
 */

export interface ChartPoint {
  label: string;
  value: number;
}

export interface ActivityItem {
  id: string;
  type: 'task' | 'topic';
  title: string;
  detail: string;
  date: string;
}

function completedDate(value: string | null): Date | null {
  if (!value) {
    return null;
  }
  const date = parseISO(value);
  return isValid(date) ? date : null;
}

/** Completed tasks for each of the last `days` days (inclusive of today). */
export function getDailyCompletionData(
  tasks: Task[],
  days = 7,
): ChartPoint[] {
  const end = new Date();
  const start = subDays(end, days - 1);

  return eachDayOfInterval({ start, end }).map((day) => ({
    label: format(day, 'EEE'),
    value: tasks.filter((task) => timestampIsOnDay(task.completedAt, day))
      .length,
  }));
}

/** Completed tasks for each of the last `months` calendar months. */
export function getMonthlyCompletionData(
  tasks: Task[],
  months = 6,
): ChartPoint[] {
  const end = new Date();
  const start = startOfMonth(subMonths(end, months - 1));

  return eachMonthOfInterval({ start, end }).map((month) => ({
    label: format(month, 'MMM'),
    value: tasks.filter((task) => {
      const date = completedDate(task.completedAt);
      return date !== null && isSameMonth(date, month);
    }).length,
  }));
}

/** Completed tasks in the last seven days (today included). */
export function getWeeklyCompletedCount(tasks: Task[]): number {
  return getDailyCompletionData(tasks, 7).reduce(
    (sum, point) => sum + point.value,
    0,
  );
}

/** Completed tasks since the first day of the current month. */
export function getMonthlyCompletedCount(tasks: Task[]): number {
  const now = new Date();
  return tasks.filter((task) => {
    const date = completedDate(task.completedAt);
    return date !== null && isSameMonth(date, now);
  }).length;
}

/**
 * A combined history of finished tasks and completed learning topics.
 * Only explicit completions appear here.
 */
export function getActivityFeed(
  tasks: Task[],
  topics: LearningTopic[],
  limit = 8,
): ActivityItem[] {
  const taskItems: ActivityItem[] = tasks
    .filter((task) => task.completedAt !== null)
    .map((task) => ({
      id: `task-${task.id}`,
      type: 'task',
      title: task.title,
      detail: CATEGORY_LABELS[task.category],
      date: task.completedAt as string,
    }));

  const topicItems: ActivityItem[] = topics
    .filter((topic) => topic.status === 'completed' && topic.completedAt)
    .map((topic) => ({
      id: `topic-${topic.id}`,
      type: 'topic',
      title: topic.name,
      detail:
        LEARNING_PHASES.find((phase) => phase.id === topic.phaseId)?.title ??
        'Learning topic',
      date: topic.completedAt as string,
    }));

  return [...taskItems, ...topicItems]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, limit);
}
