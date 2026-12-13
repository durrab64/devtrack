import { v4 as uuidv4 } from 'uuid';
import type { AppData, Skill, UserPreferences } from '../types';
import { CURRICULUM_VERSION, createDefaultTopics } from './curriculum';

/**
 * Seed helpers for a fresh workspace.
 *
 * The roadmap itself lives in `curriculum.ts`. It is re-exported here so the
 * rest of the app can keep importing roadmap content from one familiar place.
 */
export { LEARNING_PHASES, createDefaultTopics } from './curriculum';

/** All skills start at Beginner (1) and are self-assessed from there. */
export function createDefaultSkills(): Skill[] {
  const names = [
    'JavaScript',
    'TypeScript',
    'React',
    'HTML',
    'CSS',
    'Node.js',
    'SQL',
    'PostgreSQL',
    'Git',
    'Linux',
    'Docker',
    'Networking',
    'Flutter',
    'WebSockets',
    'WebRTC',
    'C++',
    'Python',
    'System Design',
  ];
  const now = new Date().toISOString();

  return names.map((name) => ({
    id: uuidv4(),
    name,
    level: 1,
    updatedAt: now,
  }));
}

export function createDefaultPreferences(): UserPreferences {
  return {
    theme: 'dark',
    displayName: 'Developer',
    sidebarCollapsed: false,
    defaultTaskPriority: 'medium',
    defaultTaskCategory: 'programming',
    showCompletedInToday: true,
  };
}

export function createDefaultData(): AppData {
  return {
    app: 'devtrack',
    version: 1,
    curriculumVersion: CURRICULUM_VERSION,
    tasks: [],
    projects: [],
    topics: createDefaultTopics(),
    skills: createDefaultSkills(),
    preferences: createDefaultPreferences(),
  };
}
