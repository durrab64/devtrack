import { isAfter, isSameDay, isValid, parseISO, startOfDay } from 'date-fns';
import type {
  Task,
  TaskCategory,
  TaskFilter,
  TaskSort,
  TaskStats,
} from '../types';
import { PRIORITY_WEIGHT } from './constants';
import { isDateOverdue, parseDateOnly } from './date';

/** Task queries and derived data. Keeping these out of components makes the
 * pages easier to read and lets several pages reuse the same logic. */

export function isTaskOverdue(task: Task): boolean {
  return task.status !== 'completed' && isDateOverdue(task.dueDate);
}

export function isTaskDueToday(task: Task): boolean {
  const due = parseDateOnly(task.dueDate);
  return due !== null && isSameDay(due, new Date());
}

export function isTaskUpcoming(task: Task): boolean {
  const due = parseDateOnly(task.dueDate);
  return due !== null && isAfter(due, startOfDay(new Date()));
}

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  switch (filter) {
    case 'all':
      return tasks;
    case 'today':
      return tasks.filter(isTaskDueToday);
    case 'upcoming':
      return tasks.filter(isTaskUpcoming);
    case 'overdue':
      return tasks.filter(isTaskOverdue);
    case 'learning':
      return tasks.filter((task) => task.learningTask !== null);
    case 'completed':
      return tasks.filter((task) => task.status === 'completed');
    case 'high':
      return tasks.filter(
        (task) =>
          task.status !== 'completed' &&
          (task.priority === 'high' || task.priority === 'urgent'),
      );
  }
}

export function filterTasksByCategory(
  tasks: Task[],
  category: TaskCategory | 'all',
): Task[] {
  if (category === 'all') {
    return tasks;
  }
  return tasks.filter((task) => task.category === category);
}

/** Counts shown on the filter pills. */
export function getFilterCounts(tasks: Task[]): Record<TaskFilter, number> {
  return {
    all: tasks.length,
    today: tasks.filter(isTaskDueToday).length,
    upcoming: tasks.filter(isTaskUpcoming).length,
    overdue: tasks.filter(isTaskOverdue).length,
    learning: tasks.filter((task) => task.learningTask !== null).length,
    completed: tasks.filter((task) => task.status === 'completed').length,
    high: tasks.filter(
      (task) =>
        task.status !== 'completed' &&
        (task.priority === 'high' || task.priority === 'urgent'),
    ).length,
  };
}

export function searchTasks(tasks: Task[], query: string): Task[] {
  const term = query.trim().toLowerCase();
  if (term === '') {
    return tasks;
  }
  return tasks.filter((task) => {
    const link = task.learningTask;
    const haystack = [
      task.title,
      task.description,
      ...task.tags,
      link?.topicName ?? '',
      link?.moduleTitle ?? '',
      link?.subtopicTitle ?? '',
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(term);
  });
}

/** Compares due dates safely; tasks without a date always come last. */
function compareDueDates(a: Task, b: Task): number {
  if (a.dueDate === null && b.dueDate === null) {
    return 0;
  }
  if (a.dueDate === null) {
    return 1;
  }
  if (b.dueDate === null) {
    return -1;
  }
  if (a.dueDate === b.dueDate) {
    if (a.dueTime === null && b.dueTime === null) {
      return 0;
    }
    if (a.dueTime === null) {
      return 1;
    }
    if (b.dueTime === null) {
      return -1;
    }
    return a.dueTime.localeCompare(b.dueTime);
  }
  return a.dueDate.localeCompare(b.dueDate);
}

export function sortTasks(tasks: Task[], sort: TaskSort): Task[] {
  const copy = [...tasks];

  switch (sort) {
    case 'due-asc':
      return copy.sort(compareDueDates);
    case 'priority-desc':
      return copy.sort((a, b) => {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        return diff !== 0 ? diff : compareDueDates(a, b);
      });
    case 'created-desc':
      return copy.sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
      );
    case 'title-asc':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
}

export function getTaskStats(tasks: Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.status === 'completed').length;
  const overdue = tasks.filter(isTaskOverdue).length;

  return {
    total,
    completed,
    pending: total - completed,
    overdue,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

/** Incomplete tasks first, then by priority and due time — used on dashboards. */
export function sortTasksForToday(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const aDone = a.status === 'completed' ? 1 : 0;
    const bDone = b.status === 'completed' ? 1 : 0;
    if (aDone !== bDone) {
      return aDone - bDone;
    }
    const priorityDiff =
      PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    if (priorityDiff !== 0) {
      return priorityDiff;
    }
    return compareDueDates(a, b);
  });
}

export function getProjectTasks(tasks: Task[], projectId: string): Task[] {
  return tasks.filter((task) => task.projectId === projectId);
}

export function getTodayTasks(tasks: Task[]): Task[] {
  return sortTasksForToday(tasks.filter(isTaskDueToday));
}

export function getOverdueTasks(tasks: Task[]): Task[] {
  return sortTasksForToday(tasks.filter(isTaskOverdue));
}

/** Completed tasks grouped by the calendar day they were finished. */
export function getCompletedOnDay(tasks: Task[], day: Date): Task[] {
  return tasks.filter((task) => {
    if (!task.completedAt) {
      return false;
    }
    const date = parseISO(task.completedAt);
    return isValid(date) && isSameDay(date, day);
  });
}

export function getTasksDueOn(tasks: Task[], dateString: string): Task[] {
  return tasks.filter((task) => task.dueDate === dateString);
}
