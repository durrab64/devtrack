import type {
  Difficulty,
  LearningPhase,
  LearningTopic,
  LearningTrack,
  Priority,
} from '../types';

/**
 * The built-in engineering curriculum.
 *
 * Phases are app content (not stored in LocalStorage). Topics are stored, so
 * every seed topic has a permanent `key`. The key is what makes the migration
 * idempotent: an existing topic keeps its id, status, notes and resources, and
 * repeated launches never create a second copy of the same curriculum item.
 *
 * Bump `CURRICULUM_VERSION` whenever seed content is added or moved. Existing
 * workspaces then receive the new content once, without being reset.
 */
export const CURRICULUM_VERSION = 2;

type TopicSeedTuple = [
  key: string,
  name: string,
  description: string,
  difficulty: Difficulty,
  priority: Priority,
  track: LearningTrack,
  estimatedHours: number,
  prerequisites?: string[],
];

interface TopicSeed {
  key: string;
  phaseId: number;
  name: string;
  description: string;
  difficulty: Difficulty;
  priority: Priority;
  track: LearningTrack;
  type: 'learning' | 'project';
  prerequisites: string[];
  exercise: string;
  criteria: string;
  estimatedHours: number;
}

interface ProjectSeed {
  key: string;
  name: string;
  description: string;
  deliverable: string;
  criteria: string;
  difficulty: Difficulty;
  priority: Priority;
  track: LearningTrack;
  estimatedHours: number;
  prerequisites: string[];
}

interface PhaseSeed {
  id: number;
  title: string;
  description: string;
  prerequisites: string[];
  objectives: string[];
  estimatedHours: number;
  completionCriteria: string[];
  topics: TopicSeedTuple[];
  projects: ProjectSeed[];
}

const CURRICULUM_PHASES: PhaseSeed[] = [
  {
    id: 1,
    title: 'Programming Foundations',
    description:
      'Language fluency, memory, scripting, SQL and the data structures every later phase depends on.',
    prerequisites: [],
    objectives: [
      'Write and debug non-trivial programs in JavaScript and TypeScript.',
      'Understand pointers, references and manual memory management in C++.',
      'Use Python for scripting and SQL for relational data.',
      'Implement core data structures and analyse their complexity.',
    ],
    estimatedHours: 240,
    completionCriteria: [
      'You can build a small program without following a tutorial line by line.',
      'You can implement arrays, linked lists, trees, graphs and hash maps from scratch.',
      'You can write SQL queries with joins, transactions and indexes.',
    ],
    topics: [
      ['js-fundamentals', 'JavaScript Fundamentals', 'Variables, constants, data types, operators, conditions, loops and expressions.', 'beginner', 'high', 'core', 16],
      ['js-collections', 'Arrays, Objects and Array Methods', 'Build and transform collections with arrays, objects, destructuring, spread/rest and array methods.', 'beginner', 'high', 'core', 14, ['js-fundamentals']],
      ['js-functions', 'Functions, Scope and Closures', 'Function declarations, scope, closures, higher-order functions and callbacks.', 'intermediate', 'high', 'core', 16, ['js-fundamentals']],
      ['js-async', 'Asynchronous JavaScript', 'Promises, async/await, the event loop and asynchronous execution.', 'intermediate', 'high', 'core', 18, ['js-functions']],
      ['js-errors-modules', 'Error Handling, Modules and JSON', 'Handle errors deliberately, split code into modules and work with JSON.', 'intermediate', 'high', 'core', 10, ['js-functions']],
      ['js-dom-fetch', 'DOM and Fetch API', 'Query and update the DOM, handle events and fetch data from HTTP APIs.', 'intermediate', 'high', 'core', 14, ['js-collections', 'js-async']],
      ['js-oop', 'Object-Oriented Programming', 'Classes, encapsulation, inheritance, composition and SOLID principles.', 'intermediate', 'medium', 'core', 12, ['js-functions']],
      ['ts-fundamentals', 'TypeScript Fundamentals', 'Static typing, primitive and reference types, inference and strict mode.', 'beginner', 'high', 'core', 12, ['js-fundamentals']],
      ['ts-shapes', 'Interfaces, Aliases, Unions and Intersections', 'Model data with interfaces, type aliases, unions and intersections.', 'intermediate', 'high', 'core', 12, ['ts-fundamentals']],
      ['ts-generics', 'Generics and Utility Types', 'Reusable typed abstractions with generics, constraints and utility types.', 'advanced', 'high', 'core', 14, ['ts-shapes']],
      ['ts-narrowing', 'Type Narrowing and Guards', 'Narrow unknown and union types safely with guards and discriminated unions.', 'intermediate', 'high', 'core', 10, ['ts-shapes']],
      ['ts-api-types', 'Type-Safe API Responses', 'Type API boundaries, validate unknown responses and avoid unsafe casts.', 'advanced', 'high', 'core', 10, ['ts-generics', 'ts-narrowing', 'js-dom-fetch']],
      ['cpp-fundamentals', 'C++ Fundamentals', 'Syntax, types, control flow, functions and compilation.', 'intermediate', 'medium', 'core', 16],
      ['cpp-memory', 'Pointers, References and Memory', 'Pointers, references, stack versus heap and manual memory management.', 'advanced', 'medium', 'core', 18, ['cpp-fundamentals']],
      ['cpp-structs-recursion', 'Structs and Recursion', 'Model data with structs and solve problems recursively.', 'intermediate', 'medium', 'core', 12, ['cpp-fundamentals']],
      ['cpp-algorithms', 'C++ Algorithms and Problem Solving', 'Implement fundamental algorithms and solve data structure problems in C++.', 'advanced', 'medium', 'core', 20, ['cpp-memory', 'cpp-structs-recursion']],
      ['python-fundamentals', 'Python Fundamentals', 'Syntax, types, control flow and built-in data structures.', 'beginner', 'medium', 'core', 12],
      ['python-functions-oop', 'Python Functions, Modules and OOP', 'Organize code with functions, modules and basic object-oriented design.', 'intermediate', 'medium', 'core', 12, ['python-fundamentals']],
      ['python-files-scripts', 'File Handling and Scripting', 'Read and write files, process data and automate small tasks.', 'intermediate', 'medium', 'core', 10, ['python-functions-oop']],
      ['sql-fundamentals', 'SQL and Relational Fundamentals', 'Tables, relationships, keys and the relational model.', 'beginner', 'high', 'core', 10],
      ['sql-crud', 'SQL CRUD Statements', 'SELECT, INSERT, UPDATE and DELETE with correct filtering.', 'beginner', 'high', 'core', 8, ['sql-fundamentals']],
      ['sql-aggregation', 'Filtering, Sorting and Grouping', 'WHERE, ORDER BY, GROUP BY and aggregate functions.', 'intermediate', 'high', 'core', 10, ['sql-crud']],
      ['sql-joins', 'Joins and Subqueries', 'Combine tables with joins and compose subqueries.', 'intermediate', 'high', 'core', 12, ['sql-aggregation']],
      ['sql-constraints-indexes', 'Constraints, Indexes and Transactions', 'Enforce integrity, index access paths and use transactions.', 'advanced', 'high', 'core', 12, ['sql-joins']],
      ['sql-normalization', 'Normalization and Query Optimization', 'Normalize schemas and reason about query plans and performance.', 'advanced', 'medium', 'core', 12, ['sql-constraints-indexes']],
      ['dsa-complexity', 'Big-O Complexity', 'Analyse time and space complexity and compare trade-offs.', 'intermediate', 'high', 'core', 8, ['js-fundamentals']],
      ['dsa-arrays-strings', 'Arrays and Strings', 'Traverse, search and manipulate arrays and strings efficiently.', 'beginner', 'high', 'core', 14, ['dsa-complexity']],
      ['dsa-linked-lists', 'Linked Lists', 'Implement singly and doubly linked lists and reason about pointer updates.', 'intermediate', 'high', 'core', 12, ['dsa-arrays-strings']],
      ['dsa-stacks-queues', 'Stacks, Queues, Hash Maps and Sets', 'Choose and implement the right linear or hashed data structure.', 'intermediate', 'high', 'core', 14, ['dsa-linked-lists']],
      ['dsa-trees-heaps', 'Trees, BSTs and Heaps', 'Traverse trees, maintain BST invariants and use heaps for priority.', 'advanced', 'high', 'core', 16, ['dsa-stacks-queues']],
      ['dsa-graphs', 'Graphs', 'Represent graphs and traverse them with breadth-first and depth-first search.', 'advanced', 'high', 'core', 16, ['dsa-trees-heaps']],
      ['dsa-sorting-searching', 'Sorting and Searching', 'Implement and compare sorting and searching algorithms.', 'intermediate', 'high', 'core', 12, ['dsa-arrays-strings']],
      ['dsa-recursion-dp', 'Recursion, Backtracking and Dynamic Programming', 'Break problems down recursively, backtrack and memoize overlapping subproblems.', 'advanced', 'high', 'core', 20, ['dsa-sorting-searching']],
    ],
    projects: [
      {
        key: 'p1-algorithm-set',
        name: 'Algorithm Practice Set',
        description:
          'Solve a graded set of array, string, tree and graph problems in JavaScript, TypeScript and C++.',
        deliverable:
          'A repository with at least 50 solved problems, short complexity notes and a few tests.',
        criteria:
          'All solutions run, examples are included, and you can explain their time and space complexity.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 40,
        prerequisites: ['dsa-arrays-strings', 'dsa-trees-heaps', 'dsa-graphs'],
      },
      {
        key: 'p1-university-db',
        name: 'University Relational Database',
        description:
          'Design and implement a normalized university database with students, courses, enrollments and grades.',
        deliverable:
          'Schema, seed data, constraints and a set of join and aggregation queries.',
        criteria:
          'The schema is normalized, constraints work, and every required query returns correct results.',
        difficulty: 'intermediate',
        priority: 'high',
        track: 'core',
        estimatedHours: 20,
        prerequisites: ['sql-joins', 'sql-constraints-indexes'],
      },
    ],
  },
  {
    id: 2,
    title: 'Computer Science Fundamentals',
    description:
      'How operating systems, processes, memory, concurrency, compilation and hardware actually work.',
    prerequisites: ['Programming Foundations'],
    objectives: [
      'Explain how an operating system runs processes and manages memory.',
      'Reason about threads, race conditions, locks and deadlocks.',
      'Understand how source code becomes executing instructions.',
    ],
    estimatedHours: 90,
    completionCriteria: [
      'You can explain process and thread scheduling without notes.',
      'You can reproduce and fix a race condition.',
      'You can sketch how memory and files are managed by an OS.',
    ],
    topics: [
      ['cs-os-fundamentals', 'Operating System Fundamentals', 'What an OS does: processes, memory, files, devices and system calls.', 'beginner', 'high', 'core', 12],
      ['cs-processes-threads', 'Processes, Threads and Context Switching', 'How processes and threads are scheduled and switched.', 'intermediate', 'high', 'core', 12, ['cs-os-fundamentals']],
      ['cs-cpu-scheduling', 'CPU Scheduling', 'Scheduling policies, priorities, starvation and throughput trade-offs.', 'intermediate', 'medium', 'core', 8, ['cs-processes-threads']],
      ['cs-memory', 'Memory, Stack, Heap and Virtual Memory', 'How memory is laid out, allocated and virtualized.', 'intermediate', 'high', 'core', 14, ['cs-os-fundamentals']],
      ['cs-file-systems', 'File Systems', 'Files, directories, inodes, permissions and persistence.', 'intermediate', 'medium', 'core', 8, ['cs-memory']],
      ['cs-concurrency', 'Concurrency, Race Conditions and Deadlocks', 'Mutexes, locks, race conditions, deadlocks and parallelism.', 'advanced', 'high', 'core', 16, ['cs-processes-threads']],
      ['cs-execution', 'How Programs Execute', 'Client-server flow, compilation, interpretation and runtime environments.', 'beginner', 'medium', 'core', 10, ['cs-os-fundamentals']],
      ['cs-compilers', 'Compilers and Interpreters', 'Lexing, parsing, abstract syntax trees, bytecode and interpretation.', 'advanced', 'medium', 'core', 10, ['cs-execution']],
      ['cs-architecture', 'Computer Architecture Basics', 'CPU, registers, caches, memory hierarchy and instruction execution.', 'intermediate', 'medium', 'core', 10, ['cs-memory']],
    ],
    projects: [
      {
        key: 'p2-concurrency-lab',
        name: 'Concurrency Lab',
        description:
          'Build a small program that demonstrates a race condition and then fix it with locks.',
        deliverable:
          'Before-and-after code, a reproducible test and a short trade-off write-up.',
        criteria:
          'The race is reproducible, the fix is correct, and the cost of locking is documented.',
        difficulty: 'intermediate',
        priority: 'high',
        track: 'core',
        estimatedHours: 8,
        prerequisites: ['cs-concurrency'],
      },
      {
        key: 'p2-mini-interpreter',
        name: 'Mini Interpreter',
        description:
          'Implement a tiny expression parser and evaluator to see the compiler pipeline in action.',
        deliverable:
          'A parser and evaluator for arithmetic, variables and simple errors.',
        criteria:
          'Handles operator precedence, variables and errors, with tests.',
        difficulty: 'advanced',
        priority: 'medium',
        track: 'core',
        estimatedHours: 14,
        prerequisites: ['cs-compilers'],
      },
    ],
  },
  {
    id: 3,
    title: 'Computer Networking',
    description:
      'From layers and IP addressing to sockets, TLS and diagnosing real network problems.',
    prerequisites: ['Programming Foundations', 'Computer Science Fundamentals'],
    objectives: [
      'Describe how a request travels from a browser to a server and back.',
      'Explain DNS, TCP, UDP, HTTP, TLS and WebSockets.',
      'Measure latency, bandwidth, packet loss and jitter.',
      'Use network tools to diagnose common failures.',
    ],
    estimatedHours: 100,
    completionCriteria: [
      'You can explain the full request path without notes.',
      'You can build a small HTTP server and a socket client.',
      'You can diagnose DNS, TLS and connection failures with standard tools.',
    ],
    topics: [
      ['net-models', 'OSI and TCP/IP Models', 'Layered networking models and what each layer is responsible for.', 'beginner', 'high', 'core', 8],
      ['net-ip', 'IP Addressing and Subnetting', 'IPv4 and IPv6 addresses, CIDR, subnets and routing basics.', 'intermediate', 'high', 'core', 12, ['net-models']],
      ['net-dns', 'DNS', 'How names resolve to addresses, records, caching and propagation.', 'intermediate', 'high', 'core', 8, ['net-ip']],
      ['net-http', 'HTTP and HTTPS', 'Requests, responses, headers, cookies, caching and HTTP versions.', 'intermediate', 'high', 'core', 12, ['net-models']],
      ['net-tls', 'TLS Basics', 'Handshakes, certificates, trust chains and encrypted transport.', 'intermediate', 'high', 'core', 10, ['net-http']],
      ['net-transport', 'TCP, UDP, Ports and Sockets', 'Reliable versus unreliable transport, ports and socket programming.', 'intermediate', 'high', 'core', 14, ['net-ip']],
      ['net-websockets', 'WebSockets', 'Upgrade handshake, frames, connection lifecycle and reconnection.', 'advanced', 'high', 'core', 10, ['net-http', 'net-transport']],
      ['net-quality', 'Latency, Bandwidth, Packet Loss and Jitter', 'Measure and reason about the quality of a network path.', 'intermediate', 'high', 'core', 10, ['net-transport']],
      ['net-middleboxes', 'NAT, Firewalls and Routers', 'How traffic is translated, filtered and routed.', 'advanced', 'medium', 'core', 10, ['net-ip']],
      ['net-connections', 'Connection Management and Troubleshooting', 'Connection pools, keep-alive, timeouts and debugging tools.', 'advanced', 'medium', 'core', 10, ['net-transport', 'net-quality']],
    ],
    projects: [
      {
        key: 'p3-http-server',
        name: 'HTTP Client and Server',
        description:
          'Build a small HTTP server and client without a framework.',
        deliverable:
          'A server with routes and a client that logs full request and response details.',
        criteria:
          'Both handle methods, status codes, headers and error paths correctly.',
        difficulty: 'intermediate',
        priority: 'high',
        track: 'core',
        estimatedHours: 12,
        prerequisites: ['net-http', 'net-transport'],
      },
      {
        key: 'p3-socket-lab',
        name: 'TCP and UDP Socket Lab',
        description:
          'Compare a TCP chat with a UDP datagram experiment to see reliability and ordering differences.',
        deliverable:
          'A working TCP chat and a UDP loss demonstration with captured output.',
        criteria:
          'You can explain reliability and ordering differences using your own capture.',
        difficulty: 'intermediate',
        priority: 'medium',
        track: 'core',
        estimatedHours: 10,
        prerequisites: ['net-transport'],
      },
    ],
  },
  {
    id: 4,
    title: 'Frontend Engineering',
    description:
      'Semantic markup, modern CSS, React, accessibility, performance and maintainable component architecture.',
    prerequisites: ['Programming Foundations'],
    objectives: [
      'Build responsive, accessible interfaces with HTML, CSS and React.',
      'Manage state, routing, forms and API data in a typed React app.',
      'Measure and improve frontend performance.',
      'Design reusable component boundaries.',
    ],
    estimatedHours: 170,
    completionCriteria: [
      'You can build a responsive React app without a tutorial.',
      'Forms, routing, loading states and errors all behave correctly.',
      'Keyboard navigation and basic accessibility checks pass.',
    ],
    topics: [
      ['html-semantics', 'HTML5 and Semantic Markup', 'Document structure, semantic elements, forms and accessible content.', 'beginner', 'high', 'core', 8],
      ['css-fundamentals', 'CSS Fundamentals', 'The box model, selectors, cascade, custom properties and typography.', 'beginner', 'high', 'core', 12, ['html-semantics']],
      ['css-layout', 'Flexbox and Grid', 'Build one- and two-dimensional layouts with flexbox and grid.', 'beginner', 'high', 'core', 12, ['css-fundamentals']],
      ['css-responsive', 'Responsive Design', 'Mobile-first layouts, breakpoints, fluid sizing and touch targets.', 'beginner', 'high', 'core', 10, ['css-layout']],
      ['browser-dom-events', 'Browser APIs, DOM and Events', 'Query and update the DOM, handle events and use browser storage APIs.', 'intermediate', 'high', 'core', 12, ['html-semantics', 'js-fundamentals']],
      ['react-fundamentals', 'React Fundamentals', 'Components, JSX, props, state, rendering and lists.', 'intermediate', 'high', 'core', 16, ['js-fundamentals', 'html-semantics']],
      ['react-hooks', 'React Hooks', 'useState, useEffect, useMemo, useCallback and custom hooks.', 'intermediate', 'high', 'core', 14, ['react-fundamentals']],
      ['react-context', 'Context API and State Management', 'Lifting state, context, reducers and when global state is justified.', 'intermediate', 'high', 'core', 12, ['react-hooks']],
      ['react-router', 'React Router', 'Client-side routing, nested layouts, route params and navigation state.', 'intermediate', 'high', 'core', 10, ['react-fundamentals']],
      ['react-forms', 'Forms and Validation', 'Controlled forms, validation, errors and accessible form feedback.', 'intermediate', 'high', 'core', 10, ['react-hooks']],
      ['react-typescript', 'TypeScript with React', 'Type props, state, events, refs and reusable components safely.', 'intermediate', 'high', 'core', 12, ['react-hooks', 'ts-fundamentals']],
      ['react-api', 'API Integration and Async UI', 'Fetch data, cancel requests and keep loading and error states coherent.', 'intermediate', 'high', 'core', 12, ['react-hooks', 'js-dom-fetch']],
      ['react-errors-loading', 'Error and Loading States', 'Design predictable empty, loading, error and retry states.', 'intermediate', 'high', 'core', 8, ['react-api']],
      ['react-performance', 'React Performance Optimization', 'Profiling, memoization, code splitting and rendering budgets.', 'advanced', 'medium', 'core', 12, ['react-hooks']],
      ['frontend-accessibility', 'Accessibility', 'Semantics, keyboard access, focus management, labels and contrast.', 'intermediate', 'high', 'core', 10, ['html-semantics', 'react-fundamentals']],
      ['ui-ux', 'UI/UX Fundamentals', 'Visual hierarchy, spacing, typography, interaction states and usability.', 'beginner', 'medium', 'core', 10],
      ['frontend-architecture', 'Component Architecture', 'Boundaries, composition, shared primitives and avoiding prop drilling.', 'advanced', 'medium', 'core', 10, ['react-fundamentals', 'react-context']],
      ['css-tailwind', 'Tailwind CSS', 'Utility-first styling, design tokens and component patterns.', 'beginner', 'low', 'optional', 8, ['css-fundamentals']],
      ['nextjs-evaluation', 'Next.js Evaluation', 'Compare Next.js rendering models with a plain Vite React app.', 'intermediate', 'low', 'optional', 10, ['react-fundamentals', 'react-router']],
    ],
    projects: [
      {
        key: 'p4-responsive-dashboard',
        name: 'Responsive Dashboard',
        description:
          'Build a responsive, accessible dashboard with reusable components and real data states.',
        deliverable:
          'Layout, component library, responsive breakpoints and keyboard navigation.',
        criteria:
          'Works at mobile, tablet and desktop widths and passes basic accessibility checks.',
        difficulty: 'intermediate',
        priority: 'high',
        track: 'core',
        estimatedHours: 20,
        prerequisites: ['css-responsive', 'frontend-accessibility', 'react-fundamentals'],
      },
      {
        key: 'p4-react-app',
        name: 'Accessible React Application',
        description:
          'Build a small React app with routing, forms, API data and error handling.',
        deliverable:
          'A deployed app with a typed API layer and documented component structure.',
        criteria:
          'Routes, forms, loading and error states, and keyboard access all work.',
        difficulty: 'intermediate',
        priority: 'high',
        track: 'core',
        estimatedHours: 24,
        prerequisites: ['react-router', 'react-forms', 'react-api', 'react-typescript'],
      },
    ],
  },
  {
    id: 5,
    title: 'Mobile Development',
    description:
      'A dedicated Flutter specialization: language, widgets, navigation, state, APIs, storage and device features.',
    prerequisites: ['Programming Foundations', 'Frontend Engineering'],
    objectives: [
      'Build Flutter screens with reusable widgets and sound state management.',
      'Integrate REST APIs, authentication and local persistence.',
      'Handle permissions, notifications and platform-specific behavior.',
      'Test mobile flows on realistic screen sizes.',
    ],
    estimatedHours: 130,
    completionCriteria: [
      'You can ship a small Flutter app with offline persistence.',
      'The app handles loading, errors and authentication cleanly.',
      'Core flows are tested on phone and tablet layouts.',
    ],
    topics: [
      ['dart-fundamentals', 'Dart Fundamentals', 'Types, null safety, control flow, collections and async code.', 'beginner', 'medium', 'core', 12, ['js-fundamentals']],
      ['flutter-architecture', 'Flutter Architecture', 'Project structure, build context, hot reload and the widget tree.', 'intermediate', 'medium', 'core', 10, ['dart-fundamentals']],
      ['flutter-widgets', 'Flutter Widgets and Layout', 'Layout widgets, lists, forms, theming and reusable composition.', 'intermediate', 'medium', 'core', 14, ['flutter-architecture']],
      ['flutter-stateful', 'Stateful and Stateless Widgets', 'Choose widget state boundaries and rebuild only what must change.', 'intermediate', 'medium', 'core', 10, ['flutter-widgets']],
      ['flutter-navigation', 'Navigation and Routing', 'Routes, nested navigators, deep links and passing data between screens.', 'intermediate', 'medium', 'core', 10, ['flutter-widgets']],
      ['flutter-state-management', 'Flutter State Management', 'Provider, Riverpod or Bloc, and choosing the right approach.', 'advanced', 'medium', 'core', 12, ['flutter-stateful']],
      ['flutter-api', 'REST API Integration', 'HTTP clients, JSON parsing, auth headers and offline-aware data flow.', 'intermediate', 'medium', 'core', 12, ['flutter-state-management', 'net-http']],
      ['flutter-auth', 'Authentication Flows', 'Login, token storage, refresh and signed-out states on mobile.', 'intermediate', 'medium', 'core', 10, ['flutter-api', 'auth-fundamentals']],
      ['flutter-storage', 'Local Storage', 'Persist small data sets with preferences, files or a local database.', 'intermediate', 'medium', 'core', 8, ['flutter-stateful']],
      ['flutter-responsive', 'Responsive Mobile UI', 'Adapt layouts for phones, tablets and orientation changes.', 'intermediate', 'medium', 'core', 10, ['flutter-widgets']],
      ['flutter-notifications', 'Notifications', 'Local and push notifications, permissions and notification routing.', 'intermediate', 'low', 'core', 8, ['flutter-architecture']],
      ['flutter-permissions', 'Permissions and Platform Features', 'Request permissions safely and use platform-specific capabilities.', 'advanced', 'medium', 'core', 10, ['flutter-architecture']],
      ['flutter-testing', 'Mobile Application Testing', 'Widget tests, integration tests and testing on real device sizes.', 'intermediate', 'medium', 'core', 10, ['flutter-stateful']],
    ],
    projects: [
      {
        key: 'p5-notes-app',
        name: 'Flutter Notes App',
        description:
          'Build an offline-first notes app with local storage and a responsive layout.',
        deliverable:
          'A working Flutter app with create, edit, delete and persistence.',
        criteria:
          'Data survives restart and the layout works on phone and tablet sizes.',
        difficulty: 'intermediate',
        priority: 'medium',
        track: 'core',
        estimatedHours: 18,
        prerequisites: ['flutter-storage', 'flutter-responsive'],
      },
      {
        key: 'p5-api-app',
        name: 'API-Backed Mobile App',
        description:
          'Build a Flutter app that authenticates and consumes a REST API.',
        deliverable:
          'Login, list and detail screens with loading, error and refresh behavior.',
        criteria:
          'Handles authentication, network failures and token refresh correctly.',
        difficulty: 'advanced',
        priority: 'medium',
        track: 'core',
        estimatedHours: 22,
        prerequisites: ['flutter-auth', 'flutter-api'],
      },
    ],
  },
  {
    id: 6,
    title: 'Backend Engineering',
    description:
      'Node.js, NestJS, REST and WebSocket APIs, validation, authentication, authorization and account security.',
    prerequisites: ['Programming Foundations', 'Computer Networking'],
    objectives: [
      'Build structured APIs with Node.js, Express and NestJS.',
      'Design resources, status codes, validation and API contracts.',
      'Implement secure authentication, tokens and role-based authorization.',
      'Expose real-time WebSocket endpoints.',
    ],
    estimatedHours: 190,
    completionCriteria: [
      'You can build and document an authenticated CRUD API.',
      'Authorization rules are enforced and tested.',
      'Request validation and error responses are consistent.',
    ],
    topics: [
      ['node-runtime', 'Node.js Runtime and Event Loop', 'How Node executes JavaScript, handles I/O and schedules callbacks.', 'intermediate', 'high', 'core', 12, ['js-async', 'cs-processes-threads']],
      ['node-modules-fs', 'Node Modules, File System and Streams', 'Modules, file I/O, buffers and streaming large data safely.', 'intermediate', 'high', 'core', 12, ['node-runtime']],
      ['node-http', 'HTTP Servers, Errors and Environment Variables', 'Create an HTTP server, handle errors and configure environments.', 'intermediate', 'high', 'core', 12, ['node-runtime', 'net-http']],
      ['express-fundamentals', 'Express Fundamentals', 'Routing, middleware, error handling and request parsing.', 'intermediate', 'high', 'core', 10, ['node-http']],
      ['nestjs-modules', 'NestJS Modules, Controllers and Services', 'Structure a NestJS application with clear feature boundaries.', 'advanced', 'high', 'core', 14, ['express-fundamentals', 'ts-fundamentals']],
      ['nestjs-di', 'Dependency Injection and Providers', 'Providers, scopes, tokens and testable dependency graphs.', 'advanced', 'high', 'core', 10, ['nestjs-modules']],
      ['nestjs-request-lifecycle', 'Middleware, Guards, Pipes and Interceptors', 'Control the NestJS request lifecycle and cross-cutting concerns.', 'advanced', 'high', 'core', 12, ['nestjs-modules']],
      ['rest-architecture', 'REST Architecture', 'Resources, representations, statelessness and API boundaries.', 'intermediate', 'high', 'core', 10, ['net-http']],
      ['api-design', 'HTTP Methods, Status Codes and API Design', 'Design predictable endpoints and correct status codes.', 'intermediate', 'high', 'core', 10, ['rest-architecture']],
      ['api-validation', 'Request Validation and Error Responses', 'Validate input and return consistent, safe error payloads.', 'intermediate', 'high', 'core', 10, ['api-design', 'ts-narrowing']],
      ['api-pagination', 'Pagination, Filtering and Versioning', 'Design list endpoints that stay stable as data grows.', 'intermediate', 'high', 'core', 10, ['api-design', 'sql-fundamentals']],
      ['api-rate-limiting', 'Rate Limiting and Abuse Protection', 'Protect APIs with quotas, throttling and safe retries.', 'advanced', 'medium', 'core', 8, ['api-design', 'redis-caching']],
      ['api-documentation', 'API Documentation', 'Document contracts, examples and errors for other developers.', 'intermediate', 'medium', 'core', 6, ['api-design']],
      ['websocket-apis', 'WebSocket APIs', 'Authenticate, authorize and manage long-lived WebSocket connections.', 'advanced', 'high', 'core', 10, ['net-websockets', 'node-http']],
      ['auth-fundamentals', 'Authentication and Password Security', 'Password hashing, credential storage and secure login flows.', 'intermediate', 'high', 'core', 12, ['net-tls']],
      ['auth-sessions-jwt', 'Sessions, JWT and Refresh Tokens', 'Compare session and token strategies and handle refresh safely.', 'advanced', 'high', 'core', 12, ['auth-fundamentals']],
      ['authz-rbac', 'Roles, Permissions and Access Control', 'Enforce role-based and permission-based access to resources.', 'advanced', 'high', 'core', 10, ['auth-sessions-jwt']],
      ['account-security', 'Secure Logout and Account Security', 'Revocation, account recovery, lockout and security notifications.', 'advanced', 'high', 'core', 8, ['authz-rbac']],
    ],
    projects: [
      {
        key: 'p6-crud-api',
        name: 'Authentication and CRUD API',
        description:
          'Build a validated, authenticated REST API backed by a relational database.',
        deliverable:
          'Auth, CRUD, migrations, tests and API documentation.',
        criteria:
          'Secure authentication, validation, correct status codes and documented endpoints.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 30,
        prerequisites: ['authz-rbac', 'api-validation', 'pg-schema-design'],
      },
      {
        key: 'p6-nest-service',
        name: 'Modular NestJS Service',
        description:
          'Build a modular NestJS service with dependency injection, guards, pipes and interceptors.',
        deliverable:
          'Feature modules, DTO validation and a role guard with tests.',
        criteria:
          'Modules are isolated and request lifecycle behavior is verified.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 24,
        prerequisites: ['nestjs-di', 'nestjs-request-lifecycle'],
      },
    ],
  },
  {
    id: 7,
    title: 'Databases and Data Engineering',
    description:
      'PostgreSQL design and operations, Redis, object storage, search indexing, backups and data consistency.',
    prerequisites: ['Programming Foundations'],
    objectives: [
      'Design normalized PostgreSQL schemas with correct constraints and indexes.',
      'Reason about transactions, isolation and query plans.',
      'Use Redis for caching, rate limiting, sessions and presence.',
      'Plan object storage, search and recovery.',
    ],
    estimatedHours: 130,
    completionCriteria: [
      'You can explain a query plan and justify an index.',
      'You can design a schema for a messaging product.',
      'Backups and cache invalidation are planned, not improvised.',
    ],
    topics: [
      ['pg-schema-design', 'PostgreSQL Relational Schema Design', 'Tables, keys, relationships and schema boundaries.', 'intermediate', 'high', 'core', 12, ['sql-fundamentals']],
      ['pg-relationships', 'Relationships and Constraints', 'Foreign keys, cardinality, cascades and integrity rules.', 'intermediate', 'high', 'core', 10, ['pg-schema-design']],
      ['pg-indexes', 'Indexes and Query Planning', 'B-tree indexes, selectivity and reading query plans.', 'advanced', 'high', 'core', 12, ['pg-relationships', 'sql-constraints-indexes']],
      ['pg-transactions', 'Transactions and Isolation Levels', 'Atomicity, isolation, locking and concurrency anomalies.', 'advanced', 'high', 'core', 12, ['pg-relationships']],
      ['pg-optimization', 'PostgreSQL Optimization', 'Diagnose slow queries and choose targeted optimizations.', 'advanced', 'medium', 'core', 12, ['pg-indexes', 'sql-normalization']],
      ['redis-caching', 'Redis Caching and TTL', 'Cache design, key naming, expiry and invalidation.', 'intermediate', 'high', 'core', 10],
      ['redis-pubsub', 'Redis Pub/Sub and Rate Limiting', 'Ephemeral messaging and counters for throttling.', 'advanced', 'medium', 'core', 10, ['redis-caching']],
      ['redis-sessions', 'Redis Sessions and Presence', 'Store sessions and presence with safe expiry.', 'advanced', 'medium', 'core', 8, ['redis-caching']],
      ['object-storage', 'Object Storage and File Upload Architecture', 'Buckets, signed URLs, validation and upload flow design.', 'intermediate', 'high', 'core', 12, ['net-http']],
      ['media-metadata', 'Image and Video Metadata', 'Extract, store and query dimensions, duration and ownership.', 'intermediate', 'medium', 'core', 8, ['object-storage']],
      ['search-indexing', 'Search Indexing and OpenSearch', 'Inverted indexes, analyzers and keeping search in sync.', 'advanced', 'medium', 'core', 12, ['pg-indexes']],
      ['backup-recovery', 'Backup, Recovery and Data Consistency', 'Backup strategies, restore drills and consistency guarantees.', 'advanced', 'high', 'core', 10, ['pg-transactions']],
    ],
    projects: [
      {
        key: 'p7-messaging-schema',
        name: 'Messaging Database Schema',
        description:
          'Design a PostgreSQL schema for users, conversations, messages and receipts.',
        deliverable:
          'ER diagram, migrations, indexes and sample queries.',
        criteria:
          'The schema supports required queries efficiently and is normalized.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 16,
        prerequisites: ['pg-schema-design', 'pg-indexes'],
      },
      {
        key: 'p7-redis-lab',
        name: 'Redis Cache and Presence Lab',
        description:
          'Add caching, rate limiting and presence to a small API using Redis.',
        deliverable:
          'A working integration with TTL, invalidation and pub/sub.',
        criteria:
          'Cache invalidation and presence expiry are demonstrated.',
        difficulty: 'advanced',
        priority: 'medium',
        track: 'core',
        estimatedHours: 14,
        prerequisites: ['redis-pubsub', 'redis-sessions'],
      },
    ],
  },
  {
    id: 8,
    title: 'Real-Time Communication',
    description:
      'WebSockets, delivery guarantees, presence, signaling, WebRTC, SFUs and low-latency audio and video.',
    prerequisites: ['Computer Networking', 'Backend Engineering'],
    objectives: [
      'Choose polling, SSE or WebSockets for the right problem.',
      'Design reconnection, ordering, acknowledgements and presence.',
      'Build WebRTC signaling and peer connections.',
      'Understand SFUs and adaptive media quality.',
    ],
    estimatedHours: 150,
    completionCriteria: [
      'You can build a chat that reconnects without duplicating messages.',
      'You can establish a peer-to-peer media connection through signaling.',
      'You can explain STUN, TURN and SFU trade-offs.',
    ],
    topics: [
      ['realtime-fundamentals', 'Real-Time System Fundamentals', 'Latency, delivery semantics and the cost of always-on connections.', 'intermediate', 'high', 'core', 8, ['net-http']],
      ['realtime-polling', 'Polling, Long Polling and SSE', 'Compare periodic requests, held requests and server-sent events.', 'intermediate', 'high', 'core', 10, ['realtime-fundamentals']],
      ['ws-lifecycle', 'WebSocket Lifecycle and Connection Management', 'Open, authenticate, track and close long-lived connections.', 'advanced', 'high', 'core', 12, ['net-websockets', 'realtime-fundamentals']],
      ['ws-reconnection', 'Reconnection and Heartbeats', 'Detect dead connections and reconnect without losing state.', 'advanced', 'high', 'core', 10, ['ws-lifecycle']],
      ['realtime-presence', 'Presence Systems', 'Track online state, expiry and multi-device presence.', 'advanced', 'high', 'core', 10, ['ws-lifecycle']],
      ['realtime-delivery', 'Message Delivery and Acknowledgements', 'Send, acknowledge and retry messages safely.', 'advanced', 'high', 'core', 12, ['ws-lifecycle']],
      ['realtime-ordering', 'Ordering and Duplicate Prevention', 'Sequence numbers, idempotency keys and exactly-once effects.', 'advanced', 'high', 'core', 12, ['realtime-delivery']],
      ['realtime-ui', 'Typing Indicators and Read Receipts', 'Model ephemeral signals and delivery state in the UI.', 'intermediate', 'medium', 'core', 8, ['realtime-delivery']],
      ['realtime-groups', 'Group Messaging and Rooms', 'Fan-out, membership and room lifecycle.', 'advanced', 'high', 'core', 10, ['realtime-delivery']],
      ['webrtc-signaling', 'Signaling Architecture', 'Exchange offers, answers and candidates over a trusted channel.', 'advanced', 'high', 'core', 12, ['ws-lifecycle', 'net-tls']],
      ['webrtc-peer', 'WebRTC Peer Connections and Media Streams', 'Create peer connections, attach tracks and manage negotiation.', 'advanced', 'high', 'core', 16, ['webrtc-signaling']],
      ['webrtc-datachannels', 'WebRTC Data Channels', 'Send low-latency application data with configurable reliability.', 'advanced', 'medium', 'core', 10, ['webrtc-peer']],
      ['webrtc-ice', 'SDP, ICE and STUN', 'Session descriptions, candidate gathering and NAT discovery.', 'advanced', 'high', 'core', 14, ['webrtc-peer', 'net-middleboxes']],
      ['webrtc-turn', 'TURN Relays and NAT Traversal', 'Relay media when direct connections fail and estimate relay cost.', 'advanced', 'high', 'core', 10, ['webrtc-ice']],
      ['webrtc-sfu', 'SFU Architecture and Media Quality', 'Selective forwarding, simulcast and multi-party media routing.', 'advanced', 'medium', 'core', 14, ['webrtc-peer', 'net-quality']],
      ['rtc-audio', 'Voice Communication', 'Audio capture, codecs, jitter buffers and echo control.', 'advanced', 'medium', 'core', 10, ['webrtc-peer']],
      ['rtc-video', 'Video Communication and Adaptive Bitrate', 'Camera capture, codecs, bitrate adaptation and quality trade-offs.', 'advanced', 'high', 'core', 12, ['webrtc-peer', 'net-quality']],
    ],
    projects: [
      {
        key: 'p8-chat',
        name: 'Live Chat Prototype',
        description:
          'Build a real-time chat with presence, acknowledgements and reconnection.',
        deliverable:
          'WebSocket server and client with rooms and delivery states.',
        criteria:
          'Reconnects cleanly, avoids duplicate messages and shows presence.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 22,
        prerequisites: ['realtime-ordering', 'realtime-presence', 'ws-reconnection'],
      },
      {
        key: 'p8-video-call',
        name: 'One-to-One Video Call',
        description:
          'Build a WebRTC one-to-one call with signaling and TURN fallback.',
        deliverable:
          'A working call with mute, connection state and documented signaling.',
        criteria:
          'Connects across NAT and recovers from signaling errors.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 24,
        prerequisites: ['webrtc-ice', 'webrtc-turn', 'rtc-video'],
      },
    ],
  },
  {
    id: 9,
    title: 'Remote Streaming and Parsec-Style Engineering',
    description:
      'The FYP specialization: screen capture, video codecs, UDP streaming, latency control and consent-based remote input.',
    prerequisites: ['Computer Networking', 'Real-Time Communication', 'Computer Science Fundamentals'],
    objectives: [
      'Capture frames from Windows with correct timing and GPU awareness.',
      'Encode and stream video with controlled latency and quality.',
      'Measure latency, loss and jitter and adapt the stream.',
      'Forward input only after explicit host authorization.',
    ],
    estimatedHours: 210,
    completionCriteria: [
      'You can capture, encode and stream a screen over a local network.',
      'You can measure end-to-end latency and explain the bottlenecks.',
      'Remote input is impossible without explicit consent and can be stopped instantly.',
    ],
    topics: [
      ['capture-fundamentals', 'Screen Capture Fundamentals', 'Frame sources, pixel formats, capture rate and permissions.', 'intermediate', 'high', 'core', 10, ['cs-architecture']],
      ['capture-windows', 'Windows Screen Capture APIs', 'Desktop Duplication, Windows Graphics Capture and their trade-offs.', 'advanced', 'high', 'core', 14, ['capture-fundamentals']],
      ['capture-frames', 'Frame Acquisition and Timing', 'Frame pacing, timestamps and avoiding tearing or stale frames.', 'advanced', 'high', 'core', 12, ['capture-windows']],
      ['capture-gpu', 'GPU Acceleration Concepts', 'Textures, shaders, zero-copy paths and GPU/CPU synchronization.', 'advanced', 'medium', 'core', 10, ['capture-frames']],
      ['video-encoding', 'Video Encoding and Decoding', 'Transforms, prediction, quantization and decoder pipelines.', 'advanced', 'high', 'core', 14, ['capture-fundamentals']],
      ['video-codecs', 'H.264, H.265 and AV1', 'Codec capabilities, licensing, hardware support and quality.', 'advanced', 'high', 'core', 14, ['video-encoding']],
      ['video-quality', 'Resolution, Frame Rate, Bitrate and Compression', 'Choose encoding settings for a latency and quality target.', 'advanced', 'high', 'core', 12, ['video-codecs']],
      ['video-hardware', 'Hardware Acceleration', 'Use hardware encoders and decoders without breaking portability.', 'advanced', 'medium', 'core', 10, ['video-codecs']],
      ['stream-udp', 'UDP Streaming and TCP Trade-offs', 'Why real-time media prefers UDP and when TCP is acceptable.', 'advanced', 'high', 'core', 12, ['net-transport', 'video-encoding']],
      ['stream-packetization', 'Packetization and Loss Recovery', 'Frame fragmentation, FEC and retransmission strategies.', 'advanced', 'high', 'core', 14, ['stream-udp']],
      ['stream-jitter', 'Jitter Buffers and Congestion Control', 'Smooth playback while reacting to network pressure.', 'advanced', 'high', 'core', 14, ['stream-packetization', 'net-quality']],
      ['stream-latency', 'Adaptive Bitrate and Latency Measurement', 'Measure end-to-end latency and adapt quality in real time.', 'advanced', 'high', 'core', 12, ['stream-jitter']],
      ['remote-input', 'Keyboard, Mouse and Controller Forwarding', 'Capture, serialize and replay input events safely.', 'advanced', 'high', 'core', 14, ['capture-fundamentals', 'net-transport']],
      ['remote-input-sync', 'Input Synchronization and Latency', 'Align input with video and avoid feedback loops.', 'advanced', 'medium', 'core', 10, ['remote-input']],
      ['remote-security', 'Permissions, Consent and Session Security', 'Explicit host authorization, scoped access and audit trails.', 'advanced', 'high', 'core', 12, ['authz-rbac', 'net-tls', 'remote-input']],
      ['remote-session', 'Session Termination and Secure Remote Access', 'Immediate stop, revocation, timeouts and encrypted transport.', 'advanced', 'high', 'core', 10, ['remote-security']],
    ],
    projects: [
      {
        key: 'p9-screen-stream',
        name: 'Local Screen Capture and Streaming Experiment',
        description:
          'Capture a screen, encode frames and stream them to a viewer on the local network.',
        deliverable:
          'A capture, encode and send pipeline with latency measurements.',
        criteria:
          'The stream is stable, latency is measured, and trade-offs are documented.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 30,
        prerequisites: ['capture-frames', 'video-quality', 'stream-latency'],
      },
      {
        key: 'p9-remote-input',
        name: 'Consent-Based Remote Input Prototype',
        description:
          'Add explicit host consent and remote keyboard and mouse events to the streaming experiment.',
        deliverable:
          'A consent prompt, input channel and an immediate session stop control.',
        criteria:
          'No input is accepted without consent and termination works instantly.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 24,
        prerequisites: ['remote-input-sync', 'remote-session'],
      },
    ],
  },
  {
    id: 10,
    title: 'Social and Community Systems',
    description:
      'Profiles, communities, posts, discussions, messaging, notifications, moderation, permissions and feeds.',
    prerequisites: ['Backend Engineering', 'Databases and Data Engineering', 'Real-Time Communication'],
    objectives: [
      'Model communities, channels, posts, comments and relationships.',
      'Design feeds, attachments, notifications and search.',
      'Implement moderation, reporting, blocking and permissions.',
      'Keep social features safe and understandable.',
    ],
    estimatedHours: 160,
    completionCriteria: [
      'You can model a community product without contradictory permissions.',
      'Moderation and blocking work end to end.',
      'Feeds and pagination remain correct as data grows.',
    ],
    topics: [
      ['social-profiles', 'User Profiles and Friend Systems', 'Identity, profiles, relationships and privacy controls.', 'intermediate', 'medium', 'core', 10, ['auth-fundamentals']],
      ['social-communities', 'Communities, Servers and Channels', 'Model communities, membership and channel structure.', 'intermediate', 'high', 'core', 12, ['pg-schema-design']],
      ['social-posts', 'Posts, Comments and Nested Discussions', 'Threaded content, ordering and depth limits.', 'intermediate', 'high', 'core', 12, ['social-communities']],
      ['social-reactions', 'Reactions, Private and Group Messaging', 'Reaction counts, direct messages and group conversations.', 'intermediate', 'high', 'core', 12, ['social-posts']],
      ['social-attachments', 'Message Attachments and File Sharing', 'Upload, validate, store and deliver user files safely.', 'intermediate', 'high', 'core', 10, ['object-storage', 'social-reactions']],
      ['social-notifications', 'Notifications and Presence', 'Fan-out, read state, batching and presence.', 'intermediate', 'high', 'core', 10, ['realtime-presence', 'social-reactions']],
      ['social-search', 'Search Across Communities', 'Index posts, comments and users with useful relevance.', 'advanced', 'medium', 'core', 10, ['search-indexing']],
      ['social-moderation', 'Moderation, Reporting and Blocking', 'Report queues, evidence, actions, appeals and blocking.', 'intermediate', 'high', 'core', 12, ['social-communities', 'authz-rbac']],
      ['social-permissions', 'Roles, Permissions and Community Administration', 'Owner, moderator and member capabilities without ambiguity.', 'advanced', 'high', 'core', 12, ['authz-rbac', 'social-moderation']],
      ['social-feeds', 'Content Feeds, Pagination and Ranking', 'Cursor pagination, ranking signals and stable feeds.', 'advanced', 'high', 'core', 14, ['social-posts', 'pg-indexes']],
      ['social-media', 'Media Storage and Delivery', 'Thumbnails, transcoding, CDN delivery and retention.', 'advanced', 'medium', 'core', 10, ['social-attachments', 'object-storage']],
    ],
    projects: [
      {
        key: 'p10-community',
        name: 'Mini Community Application',
        description:
          'Build a small community app with channels, posts, comments and reactions.',
        deliverable:
          'A working community, feed and basic moderation.',
        criteria:
          'Users can create content, react and report while permissions are enforced.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 30,
        prerequisites: ['social-posts', 'social-reactions', 'social-permissions'],
      },
      {
        key: 'p10-moderation',
        name: 'Moderation and Reporting Flow',
        description:
          'Design and implement reporting, blocking and moderator actions.',
        deliverable:
          'A report queue, block behavior and an audit log.',
        criteria:
          'Reports are actionable and blocked users cannot interact.',
        difficulty: 'advanced',
        priority: 'medium',
        track: 'core',
        estimatedHours: 16,
        prerequisites: ['social-moderation'],
      },
    ],
  },
  {
    id: 11,
    title: 'Cybersecurity and Privacy',
    description:
      'Threat modelling, web and API security, secrets, secure uploads, remote access and privacy by design.',
    prerequisites: ['Computer Networking', 'Backend Engineering'],
    objectives: [
      'Threat-model a product and prioritize realistic risks.',
      'Prevent common web, API and authentication vulnerabilities.',
      'Manage secrets and secure file uploads.',
      'Design remote access with least privilege and consent.',
    ],
    estimatedHours: 110,
    completionCriteria: [
      'You can audit a small app and explain each finding.',
      'Authentication, authorization and upload paths have explicit controls.',
      'The FYP threat model covers messaging, media and remote input.',
    ],
    topics: [
      ['security-fundamentals', 'Security Fundamentals and Encryption', 'Confidentiality, integrity, availability, symmetric and asymmetric encryption.', 'beginner', 'high', 'core', 12, ['net-tls']],
      ['security-hashing', 'Hashing and Password Security', 'Slow hashes, salts, peppers and safe password storage.', 'intermediate', 'high', 'core', 10, ['security-fundamentals']],
      ['security-tls', 'TLS and Transport Security', 'Certificate validation, pinning trade-offs and secure transport.', 'intermediate', 'high', 'core', 8, ['security-fundamentals']],
      ['security-auth', 'Authentication and Session Security', 'Credential attacks, session fixation, rotation and revocation.', 'intermediate', 'high', 'core', 10, ['auth-fundamentals', 'security-hashing']],
      ['security-authz', 'Authorization and Least Privilege', 'Object-level checks, deny-by-default and permission boundaries.', 'intermediate', 'high', 'core', 10, ['authz-rbac', 'security-auth']],
      ['security-web', 'XSS, CSRF, SQL Injection and Input Validation', 'Recognize and prevent the most common web vulnerabilities.', 'intermediate', 'high', 'core', 14, ['react-fundamentals', 'sql-fundamentals', 'api-validation']],
      ['security-api', 'API Security and Rate Limiting', 'Authentication, quotas, enumeration and abuse resistance.', 'advanced', 'high', 'core', 10, ['api-rate-limiting', 'security-web']],
      ['security-uploads', 'Secure File Uploads', 'Content validation, storage isolation and safe delivery.', 'advanced', 'medium', 'core', 10, ['object-storage', 'security-web']],
      ['security-secrets', 'Secrets Management', 'Environment configuration, rotation and avoiding secrets in source.', 'intermediate', 'high', 'core', 8, ['security-fundamentals']],
      ['security-threat-model', 'Threat Modelling and Privacy by Design', 'Data-flow diagrams, trust boundaries, mitigations and data minimization.', 'advanced', 'high', 'core', 12, ['security-fundamentals', 'architecture-modular-monolith']],
      ['security-remote', 'Secure Remote Access and Abuse Prevention', 'Consent, scoped sessions, revocation and abuse monitoring.', 'advanced', 'high', 'core', 12, ['remote-security', 'security-api']],
      ['security-audit', 'Security Audits and Testing', 'Structured review, evidence collection and remediation.', 'advanced', 'medium', 'core', 10, ['security-web', 'security-api']],
    ],
    projects: [
      {
        key: 'p11-audit',
        name: 'Security Audit of a Test Application',
        description:
          'Audit a deliberately vulnerable application and document findings.',
        deliverable:
          'Findings with severity, evidence and concrete fixes.',
        criteria:
          'Covers injection, XSS, authentication and authorization issues.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 18,
        prerequisites: ['security-web', 'security-auth'],
      },
      {
        key: 'p11-threat-model',
        name: 'FYP Threat Model',
        description:
          'Threat-model the planned FYP with data flows, trust boundaries and mitigations.',
        deliverable:
          'A data-flow diagram, prioritized threats and controls.',
        criteria:
          'Covers remote input, messaging, media and storage risks.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 12,
        prerequisites: ['security-threat-model'],
      },
    ],
  },
  {
    id: 12,
    title: 'Linux, DevOps and Infrastructure',
    description:
      'The terminal, Git, containers, CI/CD, cloud deployment, HTTPS, monitoring, backups and cost awareness.',
    prerequisites: ['Programming Foundations'],
    objectives: [
      'Work confidently in a Linux shell and manage permissions and processes.',
      'Use Git and pull-request workflows without fear of conflicts.',
      'Containerize, test and deploy an application through CI/CD.',
      'Operate a deployment with HTTPS, logs, backups and cost controls.',
    ],
    estimatedHours: 120,
    completionCriteria: [
      'You can deploy a containerized app with a valid HTTPS certificate.',
      'A CI pipeline runs tests before publishing.',
      'You can find logs and recover from a failed deployment.',
    ],
    topics: [
      ['linux-fundamentals', 'Linux Fundamentals and Terminal', 'Navigation, files, pipes, redirection and common commands.', 'beginner', 'high', 'core', 10],
      ['linux-files-permissions', 'Files, Permissions and Processes', 'Users, groups, permissions, signals and process inspection.', 'intermediate', 'high', 'core', 10, ['linux-fundamentals']],
      ['linux-networking', 'Linux Networking Commands', 'Inspect interfaces, routes, ports and connections from the shell.', 'intermediate', 'high', 'core', 8, ['linux-files-permissions', 'net-ip']],
      ['linux-environment', 'Environment Configuration', 'Shell profiles, environment variables and reproducible setup.', 'intermediate', 'medium', 'core', 6, ['linux-fundamentals']],
      ['git-github', 'Git, GitHub and Collaboration', 'Commits, remotes, reviews and a clean history.', 'beginner', 'high', 'core', 10],
      ['git-branching', 'Branching, Pull Requests and Merge Conflicts', 'Feature branches, rebases, reviews and resolving conflicts.', 'intermediate', 'high', 'core', 10, ['git-github']],
      ['docker', 'Docker and Containers', 'Images, containers, volumes, networks and Dockerfiles.', 'intermediate', 'high', 'core', 14, ['linux-fundamentals']],
      ['docker-compose', 'Docker Compose', 'Run multi-service applications with one configuration file.', 'intermediate', 'high', 'core', 10, ['docker']],
      ['cicd', 'CI/CD Fundamentals', 'Automated checks, builds, artifacts and deployments.', 'intermediate', 'high', 'core', 10, ['git-branching']],
      ['github-actions', 'GitHub Actions', 'Workflows, jobs, caching, secrets and deployment automation.', 'intermediate', 'high', 'core', 12, ['cicd']],
      ['build-test-pipelines', 'Build and Test Pipelines', 'Make pipelines fast, reliable and useful for reviewers.', 'intermediate', 'high', 'core', 10, ['github-actions']],
      ['cloud-fundamentals', 'Cloud Fundamentals', 'Compute, storage, networking and the shared responsibility model.', 'intermediate', 'medium', 'core', 10, ['linux-fundamentals']],
      ['cloud-deployment', 'Deployment and Cloud Hosting', 'Releases, environment configuration, rollbacks and health checks.', 'intermediate', 'high', 'core', 12, ['docker', 'cloud-fundamentals']],
      ['reverse-proxy-https', 'Reverse Proxies, Domains and HTTPS', 'Route traffic, terminate TLS and configure secure headers.', 'intermediate', 'high', 'core', 10, ['net-tls', 'cloud-deployment']],
      ['monitoring-backups', 'Monitoring, Backups and Costs', 'Logs, metrics, alerts, restore drills and cost visibility.', 'advanced', 'medium', 'core', 10, ['cloud-deployment']],
      ['cloud-aws', 'AWS Fundamentals', 'Core services such as EC2, S3, RDS, IAM and Route 53.', 'intermediate', 'low', 'optional', 10, ['cloud-fundamentals']],
    ],
    projects: [
      {
        key: 'p12-cicd',
        name: 'Containerized App with CI/CD',
        description:
          'Containerize an app and build a CI pipeline that tests and publishes it.',
        deliverable:
          'Dockerfile, compose file and a GitHub Actions workflow.',
        criteria:
          'The pipeline runs tests and produces a deployable image.',
        difficulty: 'intermediate',
        priority: 'high',
        track: 'core',
        estimatedHours: 20,
        prerequisites: ['docker-compose', 'build-test-pipelines'],
      },
      {
        key: 'p12-production',
        name: 'Production Deployment with HTTPS',
        description:
          'Deploy an app with a domain, TLS, reverse proxy and monitoring.',
        deliverable:
          'A live deployment with HTTPS, uptime checks and visible logs.',
        criteria:
          'Nested routes work, TLS is valid and logs are visible.',
        difficulty: 'intermediate',
        priority: 'high',
        track: 'core',
        estimatedHours: 16,
        prerequisites: ['reverse-proxy-https', 'monitoring-backups'],
      },
    ],
  },
  {
    id: 13,
    title: 'Software Architecture and System Design',
    description:
      'Requirements, diagrams, modular monoliths, APIs, caching, queues, scaling, reliability and capacity estimation.',
    prerequisites: ['Backend Engineering', 'Databases and Data Engineering', 'Computer Networking'],
    objectives: [
      'Turn requirements into a coherent architecture.',
      'Choose boundaries, data ownership and communication patterns.',
      'Reason about scaling, failure and consistency trade-offs.',
      'Estimate capacity and defend design decisions.',
    ],
    estimatedHours: 140,
    completionCriteria: [
      'You can produce a complete FYP architecture proposal.',
      'Every major component has a justified boundary and data owner.',
      'Scaling and failure modes have explicit trade-offs.',
    ],
    topics: [
      ['arch-requirements', 'Requirements Engineering', 'Stakeholders, goals, constraints and unambiguous requirements.', 'intermediate', 'high', 'core', 10],
      ['arch-nonfunctional', 'Functional and Non-Functional Requirements', 'Separate behaviour from quality attributes and constraints.', 'intermediate', 'high', 'core', 8, ['arch-requirements']],
      ['arch-uml', 'UML and Diagrams', 'Use the right diagram for the question being answered.', 'intermediate', 'medium', 'core', 10, ['arch-requirements']],
      ['arch-diagrams', 'Use-Case, Sequence, Component and ER Diagrams', 'Model actors, flows, components and data relationships.', 'intermediate', 'medium', 'core', 10, ['arch-uml']],
      ['architecture-modular-monolith', 'Modular Monolith Architecture', 'Start with clear modules and defer distributed complexity.', 'advanced', 'high', 'core', 12, ['arch-nonfunctional']],
      ['architecture-layered', 'Layered and Clean Architecture', 'Dependency direction, boundaries and testable domain logic.', 'advanced', 'high', 'core', 12, ['architecture-modular-monolith']],
      ['arch-api', 'API and Database Architecture', 'Contracts, ownership, migrations and data access boundaries.', 'advanced', 'high', 'core', 12, ['architecture-layered', 'api-design', 'pg-schema-design']],
      ['arch-caching', 'Caching Strategies', 'Where to cache, what to invalidate and how to measure benefit.', 'advanced', 'high', 'core', 10, ['redis-caching']],
      ['arch-queues', 'Message Queues and Event-Driven Architecture', 'Asynchronous work, retries, dead letters and ordering.', 'advanced', 'high', 'core', 12, ['architecture-layered', 'redis-pubsub']],
      ['arch-scaling', 'Horizontal and Vertical Scaling', 'Scale the right bottleneck and measure before adding capacity.', 'advanced', 'high', 'core', 10, ['architecture-modular-monolith', 'pg-optimization']],
      ['arch-load-balancing', 'Load Balancing and Fault Tolerance', 'Distribute traffic, detect failures and recover gracefully.', 'advanced', 'high', 'core', 10, ['net-middleboxes', 'arch-scaling']],
      ['arch-reliability', 'Reliability and Availability', 'SLOs, redundancy, degradation and graceful failure.', 'advanced', 'high', 'core', 10, ['arch-load-balancing']],
      ['distributed-systems', 'Distributed Systems Fundamentals', 'Partitions, replication, consensus and partial failure.', 'advanced', 'high', 'core', 14, ['arch-reliability']],
      ['distributed-consistency', 'Consistency, Availability and Trade-offs', 'Choose consistency models deliberately and explain the cost.', 'advanced', 'high', 'core', 12, ['distributed-systems']],
      ['arch-capacity', 'Capacity Estimation', 'Estimate storage, bandwidth, compute and growth assumptions.', 'advanced', 'medium', 'core', 8, ['arch-scaling']],
      ['system-design-exercises', 'System Design Exercises', 'Practise end-to-end designs and defend trade-offs.', 'advanced', 'high', 'core', 16, ['distributed-consistency', 'arch-capacity']],
      ['saas-fundamentals', 'SaaS Fundamentals', 'Multi-tenancy, subscriptions, onboarding and product metrics.', 'advanced', 'low', 'optional', 10, ['architecture-modular-monolith', 'authz-rbac']],
    ],
    projects: [
      {
        key: 'p13-fyp-architecture',
        name: 'FYP Architecture Proposal',
        description:
          'Produce a complete architecture proposal for the FYP.',
        deliverable:
          'Requirements, diagrams, stack decisions, data model and risk analysis.',
        criteria:
          'Covers real-time, streaming, social and security concerns with trade-offs.',
        difficulty: 'advanced',
        priority: 'high',
        track: 'core',
        estimatedHours: 30,
        prerequisites: ['architecture-layered', 'arch-api', 'system-design-exercises'],
      },
      {
        key: 'p13-capacity',
        name: 'Capacity Estimation Exercise',
        description:
          'Estimate storage, bandwidth and compute for the FYP at realistic scale.',
        deliverable:
          'Assumptions, calculations and identified bottlenecks.',
        criteria:
          'Estimates are internally consistent and identify the first bottleneck.',
        difficulty: 'advanced',
        priority: 'medium',
        track: 'core',
        estimatedHours: 10,
        prerequisites: ['arch-capacity'],
      },
    ],
  },
  {
    id: 14,
    title: 'Testing, Quality and Observability',
    description:
      'A practical test pyramid, automation, performance testing, logging, metrics, tracing and incident analysis.',
    prerequisites: ['Programming Foundations', 'Backend Engineering'],
    objectives: [
      'Choose unit, integration and end-to-end tests deliberately.',
      'Mock external systems without hiding real failures.',
      'Instrument an application with logs, metrics and traces.',
      'Debug production incidents systematically.',
    ],
    estimatedHours: 100,
    completionCriteria: [
      'Critical paths have automated tests that run in CI.',
      'A simulated failure is visible in logs, metrics and traces.',
      'You can write a useful incident timeline and follow-up.',
    ],
    topics: [
      ['testing-unit', 'Unit Testing', 'Fast, isolated tests for pure logic and edge cases.', 'beginner', 'high', 'core', 10],
      ['testing-integration', 'Integration Testing', 'Test real boundaries such as databases and HTTP clients.', 'intermediate', 'high', 'core', 10, ['testing-unit']],
      ['testing-e2e', 'End-to-End Testing', 'Exercise critical user flows through the real UI.', 'intermediate', 'high', 'core', 10, ['testing-integration']],
      ['testing-api', 'API Testing', 'Contract, status, validation and authorization tests.', 'intermediate', 'high', 'core', 8, ['api-design', 'testing-integration']],
      ['testing-component', 'Component Testing', 'Test React components through user-visible behavior.', 'intermediate', 'high', 'core', 8, ['testing-unit', 'react-fundamentals']],
      ['testing-automation', 'Test Automation', 'Keep suites reliable, fast and useful in CI.', 'intermediate', 'high', 'core', 10, ['testing-e2e']],
      ['testing-mocking', 'Mocking and Test Doubles', 'Stubs, spies, fakes and when not to mock.', 'intermediate', 'high', 'core', 8, ['testing-unit']],
      ['testing-performance', 'Performance, Load and Stress Testing', 'Measure throughput, latency and failure under pressure.', 'advanced', 'high', 'core', 10, ['testing-integration', 'arch-capacity']],
      ['observability-logging', 'Logging, Metrics and Tracing', 'Structured logs, useful metrics and distributed traces.', 'advanced', 'high', 'core', 12, ['node-http', 'monitoring-backups']],
      ['observability-errors', 'Error Monitoring', 'Capture, group and alert on real production errors.', 'intermediate', 'high', 'core', 8, ['observability-logging']],
      ['debugging', 'Debugging and Production Incident Analysis', 'Reproduce, isolate, fix and prevent regressions.', 'advanced', 'high', 'core', 10, ['observability-errors']],
    ],
    projects: [
      {
        key: 'p14-test-pyramid',
        name: 'Test Pyramid for a Small API',
        description:
          'Add unit, integration and end-to-end tests to a small API.',
        deliverable:
          'A test suite that runs automatically in CI.',
        criteria:
          'Critical paths are covered and failures point to the real cause.',
        difficulty: 'intermediate',
        priority: 'high',
        track: 'core',
        estimatedHours: 18,
        prerequisites: ['testing-e2e', 'testing-api', 'testing-automation'],
      },
      {
        key: 'p14-observability',
        name: 'Observability Dashboard',
        description:
          'Instrument an app with logs, metrics and traces.',
        deliverable:
          'A dashboard and an alert for one key failure mode.',
        criteria:
          'A simulated failure is visible in logs, metrics and traces.',
        difficulty: 'advanced',
        priority: 'medium',
        track: 'core',
        estimatedHours: 14,
        prerequisites: ['observability-logging'],
      },
    ],
  },
  {
    id: 15,
    title: 'Advanced and Optional Specializations',
    description:
      'Deep dives that are useful but not prerequisites for starting the FYP. Study them only when a real need appears.',
    prerequisites: ['Software Architecture and System Design'],
    objectives: [
      'Evaluate advanced tools against an actual product need.',
      'Prototype before committing to a specialization.',
      'Keep optional work separate from the core path.',
    ],
    estimatedHours: 220,
    completionCriteria: [
      'You can justify whether an optional technology belongs in the FYP.',
      'A small prototype exists for any optional choice you adopt.',
      'No optional topic blocks the core roadmap.',
    ],
    topics: [
      ['opt-kubernetes', 'Kubernetes', 'Container orchestration, deployments, services and operators.', 'advanced', 'medium', 'optional', 14, ['docker']],
      ['opt-terraform', 'Terraform', 'Declarative infrastructure, state and reproducible environments.', 'advanced', 'low', 'optional', 10, ['cloud-fundamentals']],
      ['opt-rabbitmq', 'RabbitMQ', 'Queues, exchanges, routing and work distribution.', 'advanced', 'low', 'optional', 8, ['arch-queues']],
      ['opt-kafka', 'Apache Kafka', 'Event logs, partitions, consumer groups and retention.', 'advanced', 'medium', 'optional', 12, ['arch-queues']],
      ['opt-opensearch', 'OpenSearch', 'Index design, analyzers and large-scale search operations.', 'advanced', 'low', 'optional', 10, ['search-indexing']],
      ['opt-distributed', 'Advanced Distributed Systems', 'Replication, consensus, consistency and failure recovery.', 'advanced', 'low', 'optional', 16, ['distributed-consistency']],
      ['opt-postgres', 'Advanced PostgreSQL Optimization', 'Advanced indexing, partitioning and workload tuning.', 'advanced', 'low', 'optional', 12, ['pg-optimization']],
      ['opt-rust', 'Rust', 'Ownership, borrowing, lifetimes and safe systems programming.', 'advanced', 'low', 'optional', 20, ['cpp-memory']],
      ['opt-cpp', 'Advanced C++', 'Modern C++, templates, concurrency and performance.', 'advanced', 'low', 'optional', 16, ['cpp-algorithms']],
      ['opt-electron', 'Electron', 'Desktop apps with web technology and native integration.', 'intermediate', 'low', 'optional', 10, ['node-runtime', 'react-fundamentals']],
      ['opt-tauri', 'Tauri', 'Lightweight desktop apps with a Rust backend and web frontend.', 'advanced', 'low', 'optional', 12, ['opt-rust', 'react-fundamentals']],
      ['opt-ai', 'AI-Assisted Features', 'Useful, safe AI features with clear limits and privacy controls.', 'intermediate', 'medium', 'optional', 10, ['api-design']],
      ['opt-privacy', 'Privacy Engineering', 'Data minimization, retention, consent and privacy reviews.', 'advanced', 'low', 'optional', 10, ['security-threat-model']],
      ['opt-cost', 'Cost Optimization', 'Measure spend, find waste and protect reliability while cutting cost.', 'advanced', 'low', 'optional', 8, ['monitoring-backups']],
      ['opt-media', 'Advanced Media Engineering', 'Advanced codecs, adaptive streaming and media pipelines.', 'advanced', 'low', 'optional', 14, ['rtc-video', 'video-codecs']],
    ],
    projects: [
      {
        key: 'p15-deep-dive',
        name: 'Optional Deep Dive Report',
        description:
          'Choose one optional technology and evaluate whether it fits the FYP.',
        deliverable:
          'A comparison, prototype notes and a clear recommendation.',
        criteria:
          'The recommendation is evidence-based and does not assume the tool is mandatory.',
        difficulty: 'advanced',
        priority: 'low',
        track: 'optional',
        estimatedHours: 12,
        prerequisites: [],
      },
      {
        key: 'p15-prototype',
        name: 'Optional Technology Prototype',
        description:
          'Build a small prototype with one optional technology.',
        deliverable:
          'A working prototype and a short lessons-learned note.',
        criteria:
          'The prototype demonstrates the core capability and its limitations.',
        difficulty: 'advanced',
        priority: 'low',
        track: 'optional',
        estimatedHours: 16,
        prerequisites: [],
      },
    ],
  },
];

/** Fixed phase metadata used by the roadmap and analytics pages. */
export const LEARNING_PHASES: LearningPhase[] = CURRICULUM_PHASES.map(
  (phase) => ({
    id: phase.id,
    title: phase.title,
    description: phase.description,
    prerequisites: phase.prerequisites,
    objectives: phase.objectives,
    estimatedHours: phase.estimatedHours,
    projects: phase.projects.map((project) => ({
      key: project.key,
      name: project.name,
      description: project.description,
      deliverable: project.deliverable,
      criteria: project.criteria,
      estimatedHours: project.estimatedHours,
    })),
    completionCriteria: phase.completionCriteria,
  }),
);

function defaultExercise(name: string): string {
  return `Practice ${name} with a small hands-on example and write down what you built.`;
}

function defaultCriteria(name: string): string {
  return `You can explain ${name} without notes and demonstrate it in a working example.`;
}

function toTopicSeed(
  phase: PhaseSeed,
  tuple: TopicSeedTuple,
): TopicSeed {
  const [
    key,
    name,
    description,
    difficulty,
    priority,
    track,
    estimatedHours,
    prerequisites = [],
  ] = tuple;

  return {
    key,
    phaseId: phase.id,
    name,
    description,
    difficulty,
    priority,
    track,
    type: 'learning',
    prerequisites,
    exercise: defaultExercise(name),
    criteria: defaultCriteria(name),
    estimatedHours,
  };
}

function toProjectTopicSeed(
  phase: PhaseSeed,
  project: ProjectSeed,
): TopicSeed {
  return {
    key: project.key,
    phaseId: phase.id,
    name: project.name,
    description: project.description,
    difficulty: project.difficulty,
    priority: project.priority,
    track: project.track,
    type: 'project',
    prerequisites: project.prerequisites,
    exercise: project.deliverable,
    criteria: project.criteria,
    estimatedHours: project.estimatedHours,
  };
}

/** Every built-in topic and project, in curriculum order. */
export const SEED_TOPICS: TopicSeed[] = CURRICULUM_PHASES.flatMap((phase) => [
  ...phase.topics.map((tuple) => toTopicSeed(phase, tuple)),
  ...phase.projects.map((project) => toProjectTopicSeed(phase, project)),
]);

const SEED_BY_KEY = new Map(SEED_TOPICS.map((topic) => [topic.key, topic]));
const SEED_ORDER = new Map(SEED_TOPICS.map((topic, index) => [topic.key, index]));

function normalizeName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const SEED_BY_NAME = new Map(
  SEED_TOPICS.map((topic) => [normalizeName(topic.name), topic]),
);

/**
 * Old names from the seven-phase roadmap. The key is `<old phase>|<name>` so
 * duplicate names in different phases (for example State Management) map to the
 * correct new topic.
 */
const LEGACY_TOPIC_KEYS: Record<string, string> = {
  '1|javascript fundamentals': 'js-fundamentals',
  '1|advanced javascript': 'js-async',
  '1|typescript': 'ts-fundamentals',
  '1|data structures and algorithms': 'dsa-arrays-strings',
  '1|object oriented programming': 'js-oop',
  '1|git and github': 'git-github',
  '1|computer science fundamentals': 'cs-os-fundamentals',
  '1|networking fundamentals': 'net-models',
  '2|html': 'html-semantics',
  '2|css': 'css-fundamentals',
  '2|responsive design': 'css-responsive',
  '2|react fundamentals': 'react-fundamentals',
  '2|react hooks': 'react-hooks',
  '2|react router': 'react-router',
  '2|state management': 'react-context',
  '2|api integration': 'react-api',
  '2|tailwind css': 'css-tailwind',
  '2|ui ux fundamentals': 'ui-ux',
  '3|node js': 'node-runtime',
  '3|nestjs': 'nestjs-modules',
  '3|rest apis': 'rest-architecture',
  '3|authentication': 'auth-fundamentals',
  '3|authorization': 'authz-rbac',
  '3|postgresql': 'pg-schema-design',
  '3|sql': 'sql-fundamentals',
  '3|redis': 'redis-caching',
  '3|database design': 'pg-relationships',
  '4|dart': 'dart-fundamentals',
  '4|flutter fundamentals': 'flutter-architecture',
  '4|flutter widgets': 'flutter-widgets',
  '4|navigation': 'flutter-navigation',
  '4|state management': 'flutter-state-management',
  '4|api integration': 'flutter-api',
  '4|mobile notifications': 'flutter-notifications',
  '5|http': 'net-http',
  '5|websockets': 'net-websockets',
  '5|webrtc': 'webrtc-peer',
  '5|stun': 'webrtc-ice',
  '5|turn': 'webrtc-turn',
  '5|voice communication': 'rtc-audio',
  '5|video communication': 'rtc-video',
  '5|real time messaging': 'realtime-delivery',
  '6|linux': 'linux-fundamentals',
  '6|docker': 'docker',
  '6|docker compose': 'docker-compose',
  '6|ci cd': 'cicd',
  '6|github actions': 'github-actions',
  '6|cloud computing': 'cloud-fundamentals',
  '6|aws fundamentals': 'cloud-aws',
  '6|deployment': 'cloud-deployment',
  '6|monitoring': 'monitoring-backups',
  '7|software architecture': 'architecture-modular-monolith',
  '7|system design': 'system-design-exercises',
  '7|saas fundamentals': 'saas-fundamentals',
  '7|cybersecurity': 'security-fundamentals',
  '7|distributed systems': 'distributed-systems',
  '7|load balancing': 'arch-load-balancing',
  '7|scalability': 'arch-scaling',
  '7|video encoding': 'video-encoding',
  '7|remote streaming': 'stream-udp',
  '7|application performance': 'react-performance',
};

const LEGACY_PHASE_MAP: Record<number, number> = {
  1: 1,
  2: 4,
  3: 6,
  4: 5,
  5: 8,
  6: 12,
  7: 13,
};

/** Best-effort placement for a custom legacy topic that has no seed match. */
function remapLegacyPhase(topic: LearningTopic): number {
  if (topic.phaseId < 1 || topic.phaseId > 7) {
    return topic.phaseId;
  }

  const name = normalizeName(topic.name);

  if (topic.phaseId === 1) {
    if (name.includes('network')) {
      return 3;
    }
    if (name.includes('computer science')) {
      return 2;
    }
    if (name.includes('git')) {
      return 12;
    }
  }

  if (topic.phaseId === 3 && /sql|postgres|redis|database/.test(name)) {
    return 7;
  }

  if (topic.phaseId === 7) {
    if (/video|stream|encoding|remote/.test(name)) {
      return 9;
    }
    if (/security|cyber|threat/.test(name)) {
      return 11;
    }
    if (/performance|architecture|system design|distributed|scal|load balanc/.test(name)) {
      return 13;
    }
    return 15;
  }

  return LEGACY_PHASE_MAP[topic.phaseId] ?? topic.phaseId;
}

function createTopicFromSeed(seed: TopicSeed): LearningTopic {
  return {
    id: `seed:${seed.key}`,
    key: seed.key,
    phaseId: seed.phaseId,
    name: seed.name,
    description: seed.description,
    difficulty: seed.difficulty,
    status: 'not-started',
    priority: seed.priority,
    track: seed.track,
    type: seed.type,
    prerequisites: [...seed.prerequisites],
    exercise: seed.exercise,
    completionCriteria: seed.criteria,
    estimatedHours: seed.estimatedHours,
    startDate: null,
    completedAt: null,
    notes: '',
    resources: [],
    learningPlan: null,
  };
}

/** New topics always start untouched. Progress is only ever set by the user. */
export function createDefaultTopics(): LearningTopic[] {
  return SEED_TOPICS.map(createTopicFromSeed);
}

function mergeTopic(
  existing: LearningTopic,
  seed: TopicSeed,
  isStructuralMigration: boolean,
): LearningTopic {
  return {
    ...existing,
    key: seed.key,
    phaseId: seed.phaseId,
    name: existing.name.trim() === '' ? seed.name : existing.name,
    description:
      existing.description.trim() === '' ? seed.description : existing.description,
    track: isStructuralMigration ? seed.track : existing.track,
    type: isStructuralMigration ? seed.type : existing.type,
    prerequisites:
      existing.prerequisites.length > 0
        ? existing.prerequisites
        : [...seed.prerequisites],
    exercise: existing.exercise.trim() === '' ? seed.exercise : existing.exercise,
    completionCriteria:
      existing.completionCriteria.trim() === ''
        ? seed.criteria
        : existing.completionCriteria,
    estimatedHours: existing.estimatedHours ?? seed.estimatedHours,
  };
}

export interface CurriculumMergeResult {
  topics: LearningTopic[];
  added: number;
}

/**
 * Merges the built-in curriculum into a saved topic list exactly once per
 * curriculum version.
 *
 * Rules:
 * - Existing topic ids, statuses, notes, resources, dates, priority and
 *   difficulty are preserved.
 * - Seed topics are matched by stable key first, then by the old phase/name
 *   alias, then by name.
 * - Unmatched topics are treated as user-created and preserved.
 * - New seed topics are appended as `not-started`; nothing is auto-completed.
 */
export function mergeCurriculum(
  topics: LearningTopic[],
  fromVersion: number,
): CurriculumMergeResult {
  if (fromVersion >= CURRICULUM_VERSION) {
    return { topics, added: 0 };
  }

  const usedKeys = new Set<string>();
  const merged: LearningTopic[] = [];

  for (const topic of topics) {
    const legacyKey =
      topic.key === ''
        ? LEGACY_TOPIC_KEYS[`${topic.phaseId}|${normalizeName(topic.name)}`]
        : undefined;
    const seed =
      (topic.key !== '' ? SEED_BY_KEY.get(topic.key) : undefined) ??
      (legacyKey !== undefined ? SEED_BY_KEY.get(legacyKey) : undefined) ??
      SEED_BY_NAME.get(normalizeName(topic.name));

    if (seed !== undefined && !usedKeys.has(seed.key)) {
      usedKeys.add(seed.key);
      merged.push(mergeTopic(topic, seed, fromVersion < 2));
    } else {
      merged.push({
        ...topic,
        phaseId: remapLegacyPhase(topic),
      });
    }
  }

  let added = 0;
  for (const seed of SEED_TOPICS) {
    if (!usedKeys.has(seed.key)) {
      merged.push(createTopicFromSeed(seed));
      added += 1;
    }
  }

  const indexed = merged.map((topic, index) => ({ topic, index }));
  indexed.sort((left, right) => {
    if (left.topic.phaseId !== right.topic.phaseId) {
      return left.topic.phaseId - right.topic.phaseId;
    }
    const leftOrder =
      left.topic.key !== ''
        ? (SEED_ORDER.get(left.topic.key) ?? 9000)
        : 9000 + left.index;
    const rightOrder =
      right.topic.key !== ''
        ? (SEED_ORDER.get(right.topic.key) ?? 9000)
        : 9000 + right.index;
    return leftOrder - rightOrder;
  });

  return { topics: indexed.map((entry) => entry.topic), added };
}

/** Resolve a prerequisite key to a readable topic name. */
export function getTopicNameByKey(key: string): string | null {
  return SEED_BY_KEY.get(key)?.name ?? null;
}
