import type { Project, ProjectProgress, Task } from '../types';
import { getProjectTasks } from './tasks';

/**
 * Project progress is always derived from its tasks.
 * It is never stored, so the percentage can never drift out of sync.
 */
export function getProjectProgress(
  projectId: string,
  allTasks: Task[],
): ProjectProgress {
  const tasks = getProjectTasks(allTasks, projectId);
  const completedTasks = tasks.filter(
    (task) => task.status === 'completed',
  ).length;

  return {
    totalTasks: tasks.length,
    completedTasks,
    percent:
      tasks.length === 0
        ? 0
        : Math.round((completedTasks / tasks.length) * 100),
  };
}

/**
 * Projects that are still in progress. Active projects come first, then
 * planning, then paused work. Completed projects are excluded.
 */
export function getOngoingProjects(projects: Project[]): Project[] {
  const statusOrder = { active: 0, planning: 1, 'on-hold': 2, completed: 3 };
  return projects
    .filter((project) => project.status !== 'completed')
    .sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
}
