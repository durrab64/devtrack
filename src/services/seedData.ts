import { v4 as uuidv4 } from 'uuid';
import type {
  AppData,
  Difficulty,
  LearningPhase,
  LearningTopic,
  Priority,
  Skill,
  UserPreferences,
} from '../types';

/**
 * Fixed roadmap structure. Phases are app content, so they are not stored in
 * LocalStorage. Each learning topic stores only its `phaseId`.
 */
export const LEARNING_PHASES: LearningPhase[] = [
  {
    id: 1,
    title: 'Programming Foundations',
    description:
      'The language and computer science fundamentals every developer needs before building larger systems.',
  },
  {
    id: 2,
    title: 'Frontend Development',
    description:
      'Everything required to build modern, accessible interfaces with React and CSS.',
  },
  {
    id: 3,
    title: 'Backend Development',
    description:
      'Server-side development, APIs, authentication and relational data.',
  },
  {
    id: 4,
    title: 'Mobile Development',
    description:
      'Cross-platform mobile development with Dart and Flutter.',
  },
  {
    id: 5,
    title: 'Real-Time Systems',
    description:
      'How real-time audio, video and messaging systems actually work.',
  },
  {
    id: 6,
    title: 'DevOps and Cloud',
    description:
      'Shipping and operating applications with containers, pipelines and cloud infrastructure.',
  },
  {
    id: 7,
    title: 'Advanced Engineering',
    description:
      'Architecture, scale and the engineering knowledge behind a production SaaS product.',
  },
];

/** Seed definitions are plain data. IDs and dates are generated at runtime. */
interface SeedTopic {
  phaseId: number;
  name: string;
  description: string;
  difficulty: Difficulty;
  priority: Priority;
}

const SEED_TOPICS: SeedTopic[] = [
  // Phase 1 — Programming Foundations
  {
    phaseId: 1,
    name: 'JavaScript Fundamentals',
    description:
      'Variables, functions, arrays, objects, loops and the core language rules.',
    difficulty: 'beginner',
    priority: 'high',
  },
  {
    phaseId: 1,
    name: 'Advanced JavaScript',
    description:
      'Closures, prototypes, the event loop, async/await and modern ES features.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 1,
    name: 'TypeScript',
    description:
      'Static types, interfaces, generics, narrowing and configuring strict projects.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 1,
    name: 'Data Structures and Algorithms',
    description:
      'Arrays, maps, trees, graphs, sorting, searching and complexity analysis.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 1,
    name: 'Object-Oriented Programming',
    description:
      'Classes, encapsulation, inheritance, composition and SOLID principles.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 1,
    name: 'Git and GitHub',
    description:
      'Commits, branches, merges, pull requests and collaborative workflows.',
    difficulty: 'beginner',
    priority: 'high',
  },
  {
    phaseId: 1,
    name: 'Computer Science Fundamentals',
    description:
      'How computers, memory, operating systems and the web work under the hood.',
    difficulty: 'beginner',
    priority: 'medium',
  },
  {
    phaseId: 1,
    name: 'Networking Fundamentals',
    description:
      'IP, DNS, TCP/UDP, HTTP, TLS and how requests travel across the internet.',
    difficulty: 'intermediate',
    priority: 'medium',
  },

  // Phase 2 — Frontend Development
  {
    phaseId: 2,
    name: 'HTML',
    description:
      'Semantic markup, document structure, forms and accessible content.',
    difficulty: 'beginner',
    priority: 'high',
  },
  {
    phaseId: 2,
    name: 'CSS',
    description:
      'The box model, flexbox, grid, custom properties and component styling.',
    difficulty: 'beginner',
    priority: 'high',
  },
  {
    phaseId: 2,
    name: 'Responsive Design',
    description:
      'Mobile-first layouts, breakpoints, fluid sizing and touch-friendly interfaces.',
    difficulty: 'beginner',
    priority: 'high',
  },
  {
    phaseId: 2,
    name: 'React Fundamentals',
    description:
      'Components, props, JSX, rendering, lists and event handling.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 2,
    name: 'React Hooks',
    description:
      'useState, useEffect, useMemo, useCallback and writing custom hooks.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 2,
    name: 'React Router',
    description:
      'Client-side routing, nested layouts, route params and navigation state.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 2,
    name: 'State Management',
    description:
      'Lifting state, Context API, reducers and knowing when global state is needed.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 2,
    name: 'API Integration',
    description:
      'Fetching data, loading and error states, caching and request cancellation.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 2,
    name: 'Tailwind CSS',
    description:
      'Utility-first styling, design tokens, responsive classes and component patterns.',
    difficulty: 'beginner',
    priority: 'low',
  },
  {
    phaseId: 2,
    name: 'UI/UX Fundamentals',
    description:
      'Visual hierarchy, spacing, typography, interaction states and usability.',
    difficulty: 'beginner',
    priority: 'medium',
  },

  // Phase 3 — Backend Development
  {
    phaseId: 3,
    name: 'Node.js',
    description:
      'The runtime, modules, the file system, streams and asynchronous server code.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 3,
    name: 'NestJS',
    description:
      'Modules, controllers, providers, dependency injection and structured APIs.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 3,
    name: 'REST APIs',
    description:
      'Resources, HTTP verbs, status codes, validation and API versioning.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 3,
    name: 'Authentication',
    description:
      'Password hashing, sessions, JWTs and secure login flows.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 3,
    name: 'Authorization',
    description:
      'Roles, permissions, access control policies and protecting resources.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 3,
    name: 'PostgreSQL',
    description:
      'Installing, querying and managing a production-grade relational database.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 3,
    name: 'SQL',
    description:
      'Joins, aggregations, subqueries, indexes and query performance.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 3,
    name: 'Redis',
    description:
      'Caching, key design, expiry, pub/sub and using Redis in real applications.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 3,
    name: 'Database Design',
    description:
      'Normalization, relationships, constraints and schema planning.',
    difficulty: 'advanced',
    priority: 'medium',
  },

  // Phase 4 — Mobile Development
  {
    phaseId: 4,
    name: 'Dart',
    description:
      'The language behind Flutter: types, null safety, classes and async code.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 4,
    name: 'Flutter Fundamentals',
    description:
      'Project structure, hot reload, stateless and stateful widgets.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 4,
    name: 'Flutter Widgets',
    description:
      'Layout widgets, lists, forms, theming and reusable UI composition.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 4,
    name: 'Navigation',
    description:
      'Routes, nested navigators, deep links and passing data between screens.',
    difficulty: 'intermediate',
    priority: 'low',
  },
  {
    phaseId: 4,
    name: 'State Management',
    description:
      'Provider, Riverpod or Bloc, and choosing the right approach for an app.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 4,
    name: 'API Integration',
    description:
      'HTTP clients, JSON parsing, auth tokens and handling offline states.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 4,
    name: 'Mobile Notifications',
    description:
      'Local and push notifications, permissions and notification routing.',
    difficulty: 'intermediate',
    priority: 'low',
  },

  // Phase 5 — Real-Time Systems
  {
    phaseId: 5,
    name: 'HTTP',
    description:
      'Requests, responses, headers, cookies, caching and HTTP/2 behavior.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 5,
    name: 'WebSockets',
    description:
      'Persistent bidirectional connections, events and reconnection strategies.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 5,
    name: 'WebRTC',
    description:
      'Peer connections, media tracks, signaling and the WebRTC lifecycle.',
    difficulty: 'advanced',
    priority: 'high',
  },
  {
    phaseId: 5,
    name: 'STUN',
    description:
      'How peers discover their public addresses and traverse NAT.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 5,
    name: 'TURN',
    description:
      'Relaying media when direct peer-to-peer connections are impossible.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 5,
    name: 'Voice Communication',
    description:
      'Audio capture, codecs, jitter buffers and low-latency voice streams.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 5,
    name: 'Video Communication',
    description:
      'Camera capture, video codecs, adaptive bitrate and multi-party video.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 5,
    name: 'Real-Time Messaging',
    description:
      'Presence, delivery states, ordering, rooms and message persistence.',
    difficulty: 'advanced',
    priority: 'medium',
  },

  // Phase 6 — DevOps and Cloud
  {
    phaseId: 6,
    name: 'Linux',
    description:
      'The shell, file permissions, processes, networking tools and server basics.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 6,
    name: 'Docker',
    description:
      'Images, containers, volumes, networking and writing Dockerfiles.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 6,
    name: 'Docker Compose',
    description:
      'Running multi-service applications locally with one configuration file.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 6,
    name: 'CI/CD',
    description:
      'Automated checks, builds and deployments from a version control pipeline.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 6,
    name: 'GitHub Actions',
    description:
      'Workflows, jobs, secrets, caching and deployment automation.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 6,
    name: 'Cloud Computing',
    description:
      'Compute, storage, networking and the shared responsibility model.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 6,
    name: 'AWS Fundamentals',
    description:
      'Core services such as EC2, S3, RDS, IAM and Route 53.',
    difficulty: 'intermediate',
    priority: 'medium',
  },
  {
    phaseId: 6,
    name: 'Deployment',
    description:
      'Domains, TLS, environment configuration, releases and rollbacks.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 6,
    name: 'Monitoring',
    description:
      'Logs, metrics, alerts, uptime checks and debugging production systems.',
    difficulty: 'advanced',
    priority: 'medium',
  },

  // Phase 7 — Advanced Engineering
  {
    phaseId: 7,
    name: 'Software Architecture',
    description:
      'Layered design, boundaries, dependency direction and maintainable systems.',
    difficulty: 'advanced',
    priority: 'high',
  },
  {
    phaseId: 7,
    name: 'System Design',
    description:
      'Designing services, data flow, storage choices and trade-off analysis.',
    difficulty: 'advanced',
    priority: 'high',
  },
  {
    phaseId: 7,
    name: 'SaaS Fundamentals',
    description:
      'Multi-tenancy, subscriptions, billing, onboarding and product metrics.',
    difficulty: 'advanced',
    priority: 'high',
  },
  {
    phaseId: 7,
    name: 'Cybersecurity',
    description:
      'Threat modeling, secure defaults, OWASP risks and defense in depth.',
    difficulty: 'intermediate',
    priority: 'high',
  },
  {
    phaseId: 7,
    name: 'Distributed Systems',
    description:
      'Consistency, partitioning, retries, idempotency and failure handling.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 7,
    name: 'Load Balancing',
    description:
      'Traffic distribution, health checks, sticky sessions and scaling strategies.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 7,
    name: 'Scalability',
    description:
      'Caching, queues, database scaling and measuring where bottlenecks appear.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 7,
    name: 'Video Encoding',
    description:
      'Codecs, bitrates, resolutions, transcoding pipelines and packaging.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 7,
    name: 'Remote Streaming',
    description:
      'Live streaming architectures, latency trade-offs and adaptive delivery.',
    difficulty: 'advanced',
    priority: 'medium',
  },
  {
    phaseId: 7,
    name: 'Application Performance',
    description:
      'Profiling, rendering performance, network budgets and Core Web Vitals.',
    difficulty: 'advanced',
    priority: 'medium',
  },
];

/** New topics always start untouched. Progress is only ever set by the user. */
export function createDefaultTopics(): LearningTopic[] {
  return SEED_TOPICS.map((topic) => ({
    id: uuidv4(),
    phaseId: topic.phaseId,
    name: topic.name,
    description: topic.description,
    difficulty: topic.difficulty,
    status: 'not-started',
    priority: topic.priority,
    startDate: null,
    completedAt: null,
    notes: '',
    resources: [],
  }));
}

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
    tasks: [],
    projects: [],
    topics: createDefaultTopics(),
    skills: createDefaultSkills(),
    preferences: createDefaultPreferences(),
  };
}
