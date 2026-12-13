import type {
  Difficulty,
  LearningPlan,
  LearningPlanModule,
  LearningPlanProgress,
  LearningPlanSubtopic,
  LearningResource,
  LearningTopic,
} from '../types';
import { LEARNING_PHASES, SEED_TOPICS } from './curriculum';
import { TOPIC_CONCEPTS } from './learningPlanContent';

/**
 * Detailed learning plans for the roadmap.
 *
 * The plan content is built-in app content, not stored in LocalStorage. It is
 * derived from the curriculum's topic metadata so every phase and topic gets a
 * plan, including topics created by the user. Progress lives in
 * `LearningTopic.learningPlan`, and generated Tasks link back with stable keys.
 */

interface RecommendedResource {
  title: string;
  url: string;
}

interface PhaseGuidance {
  why: string;
  mistakes: string[];
  resources: RecommendedResource[];
  projectComponents: string[];
}

const PHASE_GUIDANCE: Record<number, PhaseGuidance> = {
  1: {
    why: 'Language fluency, data structures and SQL are the floor for every later phase. Without them, framework code becomes memorisation instead of engineering.',
    mistakes: [
      'Copying syntax without predicting the output.',
      'Memorising algorithms without tracing the data structure by hand.',
      'Writing SQL that works on five rows and assuming it scales.',
      'Skipping memory and ownership because it feels low-level.',
    ],
    resources: [
      { title: 'MDN JavaScript guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
      { title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html' },
      { title: 'cppreference', url: 'https://en.cppreference.com/w/' },
      { title: 'Python tutorial', url: 'https://docs.python.org/3/tutorial/' },
      { title: 'PostgreSQL tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html' },
    ],
    projectComponents: [
      'A graded problem set with tests',
      'A normalized schema and seed data',
      'Complexity notes and query examples',
      'A short explanation of each design decision',
    ],
  },
  2: {
    why: 'You need a mental model of processes, memory and execution to debug performance, concurrency and strange runtime behaviour.',
    mistakes: [
      'Confusing processes with threads.',
      'Assuming locks and context switches are free.',
      'Ignoring the memory hierarchy and cache behaviour.',
      'Treating the compiler or runtime as a black box.',
    ],
    resources: [
      { title: 'Operating Systems: Three Easy Pieces', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/' },
      { title: 'Linux man-pages', url: 'https://man7.org/linux/man-pages/' },
      { title: 'MIT Missing Semester', url: 'https://missing.csail.mit.edu/' },
      { title: 'Computer Systems: A Programmer’s Perspective', url: 'https://csapp.cs.cmu.edu/' },
    ],
    projectComponents: [
      'A reproducible race condition',
      'A correct fix with measured trade-offs',
      'A parser or evaluator with tests',
      'Error handling and a short write-up',
    ],
  },
  3: {
    why: 'Every web feature is constrained by HTTP, DNS, TLS, NAT and packet loss. Networking knowledge turns vague “it is slow” bugs into testable hypotheses.',
    mistakes: [
      'Blaming the framework for network behaviour.',
      'Ignoring timeouts, retries and idempotency.',
      'Assuming WebSockets are always better than HTTP.',
      'Forgetting proxies, TLS termination and middleboxes.',
    ],
    resources: [
      { title: 'MDN HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
      { title: 'Cloudflare Learning Center', url: 'https://www.cloudflare.com/learning/' },
      { title: 'High Performance Browser Networking', url: 'https://hpbn.co/' },
      { title: 'RFC 9110: HTTP Semantics', url: 'https://www.rfc-editor.org/rfc/rfc9110.html' },
    ],
    projectComponents: [
      'A working HTTP server or socket lab',
      'Request/response and error-path tests',
      'A packet or connection trace',
      'Notes on latency, retries and failure modes',
    ],
  },
  4: {
    why: 'The FYP needs a usable, accessible interface that handles real data, loading states and failure without becoming a pile of components.',
    mistakes: [
      'Learning React APIs without understanding rendering and state ownership.',
      'Ignoring keyboard and screen-reader accessibility.',
      'Overusing global state for local UI concerns.',
      'Building layouts that only work at one screen width.',
    ],
    resources: [
      { title: 'React learn', url: 'https://react.dev/learn' },
      { title: 'MDN CSS', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
      { title: 'web.dev Learn', url: 'https://web.dev/learn/' },
      { title: 'MDN Accessibility', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility' },
    ],
    projectComponents: [
      'A responsive, accessible page or dashboard',
      'Loading, empty and error states',
      'Reusable components with clear props',
      'A short usability review',
    ],
  },
  5: {
    why: 'A mobile client may be part of the FYP. Mobile work forces explicit state, navigation, permissions and platform constraints.',
    mistakes: [
      'Fighting the framework instead of learning its widget and lifecycle model.',
      'Ignoring offline, permission and network failures.',
      'Putting business logic directly inside widgets.',
      'Testing only on one device size.',
    ],
    resources: [
      { title: 'Flutter documentation', url: 'https://docs.flutter.dev/' },
      { title: 'Dart guides', url: 'https://dart.dev/guides' },
      { title: 'Android developer guides', url: 'https://developer.android.com/docs' },
      { title: 'Apple Human Interface Guidelines', url: 'https://developer.apple.com/design/human-interface-guidelines' },
    ],
    projectComponents: [
      'A small multi-screen app',
      'Local state and API integration',
      'Permission and error handling',
      'A build that runs on a real device or emulator',
    ],
  },
  6: {
    why: 'The backend owns identity, business rules and the API contract. Weak backend design leaks into every client and every future feature.',
    mistakes: [
      'Treating validation as frontend-only.',
      'Leaking database models directly into API responses.',
      'Building authentication without logout, refresh and revocation.',
      'Ignoring rate limits, abuse and request size limits.',
    ],
    resources: [
      { title: 'Node.js documentation', url: 'https://nodejs.org/en/docs' },
      { title: 'Express guide', url: 'https://expressjs.com/' },
      { title: 'NestJS documentation', url: 'https://docs.nestjs.com/' },
      { title: 'OWASP API Security', url: 'https://owasp.org/www-project-api-security/' },
    ],
    projectComponents: [
      'A versioned HTTP API',
      'Validation and authorization rules',
      'Error and rate-limit behaviour',
      'Integration tests for critical routes',
    ],
  },
  7: {
    why: 'Data outlives code. Schema, transactions, indexes and backup strategy decide whether the product survives real usage.',
    mistakes: [
      'Designing tables around screens instead of entities and relationships.',
      'Adding indexes without reading query plans.',
      'Treating Redis as a primary database.',
      'Skipping restore drills and consistency checks.',
    ],
    resources: [
      { title: 'PostgreSQL documentation', url: 'https://www.postgresql.org/docs/' },
      { title: 'Use The Index, Luke', url: 'https://use-the-index-luke.com/' },
      { title: 'Redis documentation', url: 'https://redis.io/docs/latest/' },
      { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' },
    ],
    projectComponents: [
      'A schema with constraints and migrations',
      'Seeded data and realistic queries',
      'A query plan and index review',
      'A backup and restore check',
    ],
  },
  8: {
    why: 'Chat, presence, calls and collaboration depend on real-time transport. Small assumptions about ordering, delivery and reconnection become user-visible bugs.',
    mistakes: [
      'Assuming messages arrive once, in order and immediately.',
      'Ignoring reconnect, heartbeat and presence expiry.',
      'Using polling for low-latency media.',
      'Skipping backpressure and slow-consumer handling.',
    ],
    resources: [
      { title: 'MDN WebSockets API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API' },
      { title: 'WebRTC overview', url: 'https://webrtc.org/getting-started/overview' },
      { title: 'WebRTC for the Curious', url: 'https://webrtcforthecurious.com/' },
      { title: 'Socket.IO documentation', url: 'https://socket.io/docs/v4/' },
    ],
    projectComponents: [
      'A real-time chat or call flow',
      'Reconnect and delivery handling',
      'Presence or room membership',
      'Latency and failure observations',
    ],
  },
  9: {
    why: 'Remote streaming and control combine capture, encoding, transport and security. It is the hardest subsystem in the FYP and rewards measurement over guesswork.',
    mistakes: [
      'Measuring average latency instead of p95, jitter and loss.',
      'Ignoring GPU/CPU copies and encode/decode cost.',
      'Sending raw frames over TCP and calling it real-time.',
      'Forgetting consent, session revocation and audit trails.',
    ],
    resources: [
      { title: 'Windows Graphics Capture', url: 'https://learn.microsoft.com/en-us/windows/win32/graphics-capture/desktop-duplication-api' },
      { title: 'FFmpeg documentation', url: 'https://ffmpeg.org/documentation.html' },
      { title: 'WebRTC for the Curious', url: 'https://webrtcforthecurious.com/' },
      { title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
    ],
    projectComponents: [
      'A capture and encode pipeline',
      'A transport with latency measurements',
      'Input forwarding or session control',
      'A consent and revocation model',
    ],
  },
  10: {
    why: 'Social features need permissions, feeds, moderation and media delivery. They fail socially as often as they fail technically.',
    mistakes: [
      'Building feeds without pagination or stable ordering.',
      'Treating moderation and reporting as an afterthought.',
      'Storing large media files in the database.',
      'Ignoring abuse, privacy and data retention.',
    ],
    resources: [
      { title: 'PostgreSQL documentation', url: 'https://www.postgresql.org/docs/' },
      { title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
      { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' },
      { title: 'web.dev Learn', url: 'https://web.dev/learn/' },
    ],
    projectComponents: [
      'Posts, comments and permissions',
      'A paginated feed or search',
      'A moderation or reporting path',
      'Media storage and delivery notes',
    ],
  },
  11: {
    why: 'Security and privacy are product requirements, especially for remote access and user-generated content. They cannot be bolted on after the demo works.',
    mistakes: [
      'Adding authentication without authorization checks.',
      'Trusting client-side validation.',
      'Logging secrets, tokens or personal data.',
      'Treating threat modelling as a one-time document.',
    ],
    resources: [
      { title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
      { title: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security' },
      { title: 'OWASP ASVS', url: 'https://owasp.org/www-project-application-security-verification-standard/' },
      { title: 'NIST Privacy Framework', url: 'https://www.nist.gov/privacy-framework' },
    ],
    projectComponents: [
      'A threat model with trust boundaries',
      'Authorization and upload protections',
      'An audit or abuse-detection path',
      'A privacy and retention review',
    ],
  },
  12: {
    why: 'You need repeatable environments, safe deploys and evidence when production fails. Manual server changes do not survive a second deployment.',
    mistakes: [
      'Configuring servers by hand and calling it infrastructure.',
      'Deploying without rollback or health checks.',
      'Storing secrets in Git or client bundles.',
      'Monitoring only CPU and ignoring user-facing errors.',
    ],
    resources: [
      { title: 'Docker documentation', url: 'https://docs.docker.com/' },
      { title: 'Kubernetes documentation', url: 'https://kubernetes.io/docs/home/' },
      { title: 'GitHub Actions documentation', url: 'https://docs.github.com/en/actions' },
      { title: 'Google SRE Book', url: 'https://sre.google/sre-book/table-of-contents/' },
    ],
    projectComponents: [
      'A reproducible build and container',
      'A CI pipeline with checks',
      'A deploy and rollback path',
      'Health checks and basic monitoring',
    ],
  },
  13: {
    why: 'Architecture is where requirements become boundaries, data ownership and failure decisions. It is not a diagram contest.',
    mistakes: [
      'Choosing microservices before a modular monolith.',
      'Drawing boxes without assigning data ownership.',
      'Ignoring capacity, failure modes and operational cost.',
      'Designing for imagined scale instead of the FYP’s real load.',
    ],
    resources: [
      { title: 'AWS Well-Architected Framework', url: 'https://aws.amazon.com/architecture/well-architected/' },
      { title: 'Martin Fowler: Architecture', url: 'https://martinfowler.com/architecture/' },
      { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' },
      { title: 'Azure Architecture Center', url: 'https://learn.microsoft.com/en-us/azure/architecture/' },
    ],
    projectComponents: [
      'Requirements and quality attributes',
      'Component, sequence and data diagrams',
      'Capacity and failure analysis',
      'A defensible stack decision record',
    ],
  },
  14: {
    why: 'Tests and observability are how you change the system without guessing. They turn “it works on my machine” into evidence.',
    mistakes: [
      'Testing implementation details instead of behaviour.',
      'Mocking everything and hiding real integration failures.',
      'Only logging errors without metrics or traces.',
      'Keeping slow or flaky suites out of CI.',
    ],
    resources: [
      { title: 'Practical Test Pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
      { title: 'OpenTelemetry documentation', url: 'https://opentelemetry.io/docs/' },
      { title: 'Google SRE Book', url: 'https://sre.google/sre-book/table-of-contents/' },
      { title: 'Playwright documentation', url: 'https://playwright.dev/docs/intro' },
    ],
    projectComponents: [
      'A test suite for critical paths',
      'CI automation and clear failure output',
      'Logs, metrics and a trace',
      'An incident or failure review',
    ],
  },
  15: {
    why: 'Optional specialisations are valuable only when tied to a real product need. They should be evaluated and prototyped, not adopted because they are popular.',
    mistakes: [
      'Adopting a tool because it is popular.',
      'Prototyping without success criteria.',
      'Letting optional work delay a required prerequisite.',
      'Ignoring operational cost, lock-in and team learning time.',
    ],
    resources: [
      { title: 'Kubernetes documentation', url: 'https://kubernetes.io/docs/home/' },
      { title: 'Terraform documentation', url: 'https://developer.hashicorp.com/terraform/docs' },
      { title: 'Apache Kafka documentation', url: 'https://kafka.apache.org/documentation/' },
      { title: 'The Rust Book', url: 'https://doc.rust-lang.org/book/' },
    ],
    projectComponents: [
      'A clear problem statement',
      'A small prototype with limits',
      'A comparison against the current approach',
      'A recommendation with evidence',
    ],
  },
};

const TOPIC_RESOURCE_HINTS: { pattern: RegExp; resources: RecommendedResource[] }[] = [
  {
    pattern: /javascript|closure|async|dom|fetch/i,
    resources: [
      { title: 'MDN JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
      { title: 'JavaScript.info', url: 'https://javascript.info/' },
    ],
  },
  {
    pattern: /typescript|generics|type|narrow/i,
    resources: [
      { title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html' },
      { title: 'TypeScript playground', url: 'https://www.typescriptlang.org/play' },
    ],
  },
  {
    pattern: /c\+\+|cpp|pointer|memory/i,
    resources: [
      { title: 'cppreference', url: 'https://en.cppreference.com/w/' },
      { title: 'C++ Core Guidelines', url: 'https://isocpp.github.io/CppCoreGuidelines/' },
    ],
  },
  {
    pattern: /python/i,
    resources: [{ title: 'Python tutorial', url: 'https://docs.python.org/3/tutorial/' }],
  },
  {
    pattern: /sql|postgres|database|normaliz|index|transaction/i,
    resources: [
      { title: 'PostgreSQL documentation', url: 'https://www.postgresql.org/docs/' },
      { title: 'Use The Index, Luke', url: 'https://use-the-index-luke.com/' },
    ],
  },
  {
    pattern: /data structure|algorithm|complexity|graph|tree|heap|dynamic programming/i,
    resources: [
      { title: 'VisuAlgo', url: 'https://visualgo.net/en' },
      { title: 'Open Data Structures', url: 'https://opendatastructures.org/' },
    ],
  },
  {
    pattern: /network|http|dns|tls|tcp|udp|socket|websocket/i,
    resources: [
      { title: 'MDN HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
      { title: 'High Performance Browser Networking', url: 'https://hpbn.co/' },
    ],
  },
  {
    pattern: /html|css|responsive|accessib|ui|ux/i,
    resources: [
      { title: 'MDN CSS', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
      { title: 'web.dev Learn', url: 'https://web.dev/learn/' },
    ],
  },
  {
    pattern: /react|hook|component|state management/i,
    resources: [
      { title: 'React learn', url: 'https://react.dev/learn' },
      { title: 'React reference', url: 'https://react.dev/reference/react' },
    ],
  },
  {
    pattern: /flutter|dart|mobile/i,
    resources: [
      { title: 'Flutter documentation', url: 'https://docs.flutter.dev/' },
      { title: 'Dart language tour', url: 'https://dart.dev/language' },
    ],
  },
  {
    pattern: /node|express|nestjs|backend/i,
    resources: [
      { title: 'Node.js documentation', url: 'https://nodejs.org/en/docs' },
      { title: 'NestJS documentation', url: 'https://docs.nestjs.com/' },
    ],
  },
  {
    pattern: /api|rest|auth|session|jwt|rbac|authorization/i,
    resources: [
      { title: 'OWASP API Security', url: 'https://owasp.org/www-project-api-security/' },
      { title: 'MDN HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
    ],
  },
  {
    pattern: /redis|cache|queue|pub\/sub/i,
    resources: [{ title: 'Redis documentation', url: 'https://redis.io/docs/latest/' }],
  },
  {
    pattern: /webrtc|rtc|peer|stun|turn|sfu|media/i,
    resources: [
      { title: 'WebRTC for the Curious', url: 'https://webrtcforthecurious.com/' },
      { title: 'WebRTC overview', url: 'https://webrtc.org/getting-started/overview' },
    ],
  },
  {
    pattern: /video|codec|encoding|stream|capture|remote/i,
    resources: [
      { title: 'FFmpeg documentation', url: 'https://ffmpeg.org/documentation.html' },
      { title: 'Windows Graphics Capture', url: 'https://learn.microsoft.com/en-us/windows/win32/graphics-capture/desktop-duplication-api' },
    ],
  },
  {
    pattern: /docker|container|linux|devops|deploy|ci\/cd|pipeline|cloud/i,
    resources: [
      { title: 'Docker documentation', url: 'https://docs.docker.com/' },
      { title: 'GitHub Actions documentation', url: 'https://docs.github.com/en/actions' },
    ],
  },
  {
    pattern: /security|threat|vulnerab|privacy|audit/i,
    resources: [
      { title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
      { title: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security' },
    ],
  },
  {
    pattern: /test|mock|observab|logging|metrics|tracing|debug/i,
    resources: [
      { title: 'Practical Test Pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
      { title: 'OpenTelemetry documentation', url: 'https://opentelemetry.io/docs/' },
    ],
  },
  {
    pattern: /architecture|distributed|scal|system design|reliability|capacity/i,
    resources: [
      { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' },
      { title: 'Martin Fowler: Architecture', url: 'https://martinfowler.com/architecture/' },
    ],
  },
  {
    pattern: /git|github/i,
    resources: [{ title: 'Pro Git', url: 'https://git-scm.com/book/en/v2' }],
  },
];

const CONCEPT_HINTS: { pattern: RegExp; note: string }[] = [
  {
    pattern: /\bvariables?\b|\bconst\b|\blet\b|\bscope\b|hoist/i,
    note: 'Separate declaration, scope, reassignment and value-versus-reference behaviour. Predict the output before running the example.',
  },
  {
    pattern: /\breact\b|\bhooks?\b|component/i,
    note: 'Decide what is local state, derived state and server state. Watch for unnecessary renders and stale closures.',
  },
  {
    pattern: /\bfunctions?\b|closure|callback|higher-order/i,
    note: 'Track parameters, return values, captured scope and when the function is actually invoked.',
  },
  {
    pattern: /promise|async|await|event loop|concurr/i,
    note: 'Follow the order of synchronous code, microtasks and macrotasks. Do not assume `await` pauses the entire program.',
  },
  {
    pattern: /\bdom\b|\bevents?\b|fetch/i,
    note: 'Connect the event lifecycle to the DOM update and the network request. Check loading, success and failure states.',
  },
  {
    pattern: /\btypes?\b|interface|generic|\bunions?\b|narrow/i,
    note: 'Write the type you actually need, then prove it rejects invalid values. Avoid `as` casts that silence the compiler.',
  },
  {
    pattern: /pointer|memory|ownership|borrow/i,
    note: 'Draw the memory layout. Identify who owns each value, when it is freed, and what can invalidate a reference.',
  },
  {
    pattern: /recursion|backtrack|dynamic programming|memo/i,
    note: 'Write the base case, the recurrence and the state being memoised. Trace a tiny input by hand before coding.',
  },
  {
    pattern: /complexity|big-o|algorithm/i,
    note: 'Count the dominant operations and the extra memory. Compare the theoretical bound with a measurement.',
  },
  {
    pattern: /\bsql\b|\bjoins?\b|\bindex(es)?\b|transaction|normaliz|\bquer(y|ies)\b/i,
    note: 'Start from the relational result you need, then read the query plan. Check correctness on edge-case rows, not just the happy path.',
  },
  {
    pattern: /\bhttp\b|request|response|\brest\b|\bapis?\b|endpoint/i,
    note: 'Name the method, status code, headers, body and failure behaviour. Treat the API contract as a public interface.',
  },
  {
    pattern: /\bauth|session|\btokens?\b|\bjwt\b|\brbac\b|permission/i,
    note: 'Separate authentication from authorization. Test expiry, revocation, logout and the “wrong role” path.',
  },
  {
    pattern: /cache|redis|queue|pub\/sub/i,
    note: 'Decide what is cached, for how long, how it is invalidated, and what happens when the cache is unavailable.',
  },
  {
    pattern: /websocket|socket|reconnect|presence/i,
    note: 'Handle open, close, reconnect and duplicate delivery. Assume the network can drop messages or reorder them.',
  },
  {
    pattern: /webrtc|\bpeers?\b|\bice\b|\bstun\b|\bturn\b|\bsfu\b/i,
    note: 'Trace signaling, candidate gathering, negotiation and media flow. Test a restrictive network, not only localhost.',
  },
  {
    pattern: /video|codec|encoding|stream|capture/i,
    note: 'Measure frame timing, bitrate and end-to-end latency. A correct pipeline that is too slow is still a failure.',
  },
  {
    pattern: /docker|container|kubernetes|deploy|ci\/cd/i,
    note: 'Make the environment reproducible and the failure observable. Know how to roll back before you deploy.',
  },
  {
    pattern: /security|threat|vulnerab|privacy|audit/i,
    note: 'Identify the asset, the attacker and the trust boundary. A mitigation you cannot test is not yet a mitigation.',
  },
  {
    pattern: /\btests?\b|\btesting\b|\bmocks?\b|observab|logging|metrics|tracing|debug/i,
    note: 'Test behaviour, not implementation details. Make the failure output tell you what actually broke.',
  },
  {
    pattern: /architecture|distributed|\bscal|reliability|capacity/i,
    note: 'Write down the assumption, the trade-off and the failure mode. Prefer the simplest design that meets the requirement.',
  },
  {
    pattern: /flutter|widget|state management/i,
    note: 'Separate UI state from business state. Check rebuild behaviour and what happens when the platform or network fails.',
  },
  {
    pattern: /\bnode\b|\bexpress\b|nestjs|backend/i,
    note: 'Trace the request through middleware, validation, service and persistence. Handle errors at the boundary.',
  },
  {
    pattern: /\blinux\b|\bshell\b|\bprocess(es)?\b|file system/i,
    note: 'Use the real command and inspect its output. Learn the failure signals, not just the happy-path invocation.',
  },
  {
    pattern: /\bgit\b|version control|branch/i,
    note: 'Practise the workflow on a disposable repository. Check the diff and history before you push.',
  },
];

const DIFFICULTY_DEPTH: Record<Difficulty, string> = {
  beginner:
    'Keep the example small and avoid abstractions until you can repeat the basic result without a tutorial.',
  intermediate:
    'Connect it to a realistic feature and handle one failure path, not just the happy path.',
  advanced:
    'Name the trade-offs, measure where possible, and explain what fails under load, bad input or partial failure.',
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function toResource(resource: RecommendedResource): LearningResource {
  return {
    id: `plan-${slugify(resource.title)}`,
    title: resource.title,
    url: resource.url,
  };
}

function getPhase(phaseId: number) {
  return LEARNING_PHASES.find((phase) => phase.id === phaseId) ?? LEARNING_PHASES[0];
}

function getGuidance(phaseId: number): PhaseGuidance {
  return PHASE_GUIDANCE[phaseId] ?? PHASE_GUIDANCE[15];
}

function uniqueStrings(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function capitalize(value: string): string {
  if (value.length === 0) {
    return value;
  }
  // Leave identifiers such as `useState`, `iOS` and acronyms untouched.
  if (/[A-Z]/.test(value)) {
    return value;
  }
  return value[0].toUpperCase() + value.slice(1);
}

function splitConcepts(description: string): string[] {
  const cleaned = description.replace(/\s+/g, ' ').replace(/[.]$/, '').trim();
  if (cleaned === '') {
    return [];
  }

  const colonIndex = cleaned.indexOf(': ');
  const listPart =
    colonIndex !== -1 && cleaned.slice(colonIndex + 2).includes(',')
      ? cleaned.slice(colonIndex + 2)
      : cleaned;

  // Only split prose on " and " when the text is clearly a comma-separated
  // list. Splitting ordinary sentences produces broken subtopic titles.
  if (!listPart.includes(',')) {
    return [];
  }

  const pieces = listPart
    .split(/,\s*|\s+and\s+/i)
    .map((piece) => piece.replace(/^and\s+/i, '').trim())
    .filter((piece) => piece.length >= 3 && piece.length <= 80);

  return uniqueStrings(pieces).slice(0, 10);
}

function fallbackConcepts(topic: LearningTopic): string[] {
  const concepts = [
    `The mental model and vocabulary of ${topic.name}`,
    'The core workflow and syntax',
    `A small end-to-end ${topic.name} example`,
    'Debugging and verification',
  ];

  if (topic.difficulty === 'advanced') {
    concepts.push('Trade-offs, edge cases and failure modes');
  }

  return concepts;
}

function getConcepts(topic: LearningTopic): string[] {
  if (topic.key !== '') {
    const curated = TOPIC_CONCEPTS[topic.key];
    if (curated !== undefined && curated.length >= 3) {
      return curated;
    }
  }

  const fromDescription = splitConcepts(topic.description);
  if (fromDescription.length >= 3) {
    return fromDescription;
  }
  return fallbackConcepts(topic);
}

function groupConcepts(concepts: string[], requestedModules: number): string[][] {
  const moduleCount = Math.max(
    1,
    Math.min(requestedModules, Math.ceil(concepts.length / 2)),
  );
  const baseSize = Math.floor(concepts.length / moduleCount);
  let remainder = concepts.length % moduleCount;
  const groups: string[][] = [];
  let index = 0;

  for (let moduleIndex = 0; moduleIndex < moduleCount; moduleIndex += 1) {
    const size = baseSize + (remainder > 0 ? 1 : 0);
    remainder = Math.max(0, remainder - 1);
    groups.push(concepts.slice(index, index + size));
    index += size;
  }

  return groups.filter((group) => group.length > 0);
}

function roundMinutes(minutes: number): number {
  return Math.max(10, Math.round(minutes / 5) * 5);
}

function conceptHint(topic: LearningTopic, concept: string): string {
  const haystack = `${topic.name} ${concept}`;
  return (
    CONCEPT_HINTS.find((hint) => hint.pattern.test(haystack))?.note ??
    'Work out what problem it solves, the exact syntax or workflow, and the result it produces.'
  );
}

function buildSubtopic(
  topic: LearningTopic,
  concept: string,
  moduleKey: string,
  index: number,
  estimatedMinutes: number,
): LearningPlanSubtopic {
  return {
    key: `${moduleKey}-${index + 1}`,
    title: capitalize(concept),
    explanation: `${capitalize(concept)} is a concrete part of ${topic.name}. ${conceptHint(
      topic,
      concept,
    )} ${DIFFICULTY_DEPTH[topic.difficulty]}`,
    criteria: `You can use ${concept} in a small ${topic.name} example, explain the result without copying a tutorial, and recognise one failure mode.`,
    exercise: `Isolate ${concept} in a tiny example, then add one realistic constraint from ${topic.name}. Record what changed and why.`,
    estimatedMinutes,
  };
}

function moduleTitle(index: number, count: number): string {
  if (count <= 2) {
    return index === 0 ? 'Foundations' : 'Core mechanics';
  }
  if (count === 3) {
    return ['Foundations', 'Core mechanics', 'Applying the ideas'][index];
  }
  return ['Foundations', 'Core mechanics', 'Applying the ideas', 'Trade-offs and failure modes'][
    index
  ];
}

function getDependents(key: string): string[] {
  if (key === '') {
    return [];
  }
  return SEED_TOPICS.filter(
    (seed) => seed.key !== key && seed.prerequisites.includes(key),
  )
    .slice(0, 4)
    .map((seed) => seed.name);
}

function getResources(topic: LearningTopic): LearningResource[] {
  const guidance = getGuidance(topic.phaseId);
  const hinted = TOPIC_RESOURCE_HINTS.filter((hint) =>
    hint.pattern.test(`${topic.name} ${topic.description}`),
  ).flatMap((hint) => hint.resources);
  const seen = new Set<string>();
  const resources: LearningResource[] = [];

  for (const item of [...hinted, ...guidance.resources]) {
    if (!seen.has(item.url)) {
      seen.add(item.url);
      resources.push(toResource(item));
    }
  }

  return resources.slice(0, 5);
}

function getCommonMistakes(topic: LearningTopic): string[] {
  const guidance = getGuidance(topic.phaseId);
  const mistakes = [
    ...guidance.mistakes,
    topic.difficulty === 'beginner'
      ? 'Skipping fundamentals and copying code without predicting the output.'
      : topic.difficulty === 'advanced'
        ? 'Treating advanced tooling as a substitute for understanding the underlying mechanism.'
        : 'Learning the happy path and ignoring the failure path.',
    ...(topic.track === 'optional'
      ? ['Letting optional work delay a required prerequisite.']
      : []),
    ...(topic.type === 'project'
      ? [
          'Building features before defining acceptance criteria.',
          'Treating a demo as production-ready.',
          'Skipping tests because the project is “just” an FYP.',
        ]
      : []),
  ];

  return uniqueStrings(mistakes).slice(0, 6);
}

function listPhrase(items: string[]): string {
  if (items.length === 0) {
    return '';
  }
  if (items.length === 1) {
    return items[0];
  }
  if (items.length === 2) {
    return `${items[0]} and ${items[1]}`;
  }
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** Seed topics carry a generated exercise; prefer a concept-specific one. */
function hasCustomExercise(topic: LearningTopic): boolean {
  const value = topic.exercise.trim();
  return (
    value !== '' &&
    !value.startsWith(`Practice ${topic.name} with a small hands-on example`)
  );
}

function hasCustomCriteria(topic: LearningTopic): boolean {
  const value = topic.completionCriteria.trim();
  return (
    value !== '' &&
    !value.startsWith(
      `You can explain ${topic.name} without notes and demonstrate`,
    )
  );
}

function buildPracticeModule(
  topic: LearningTopic,
  concepts: string[],
): LearningPlanModule {
  const exercise = hasCustomExercise(topic)
    ? topic.exercise.trim()
    : `Build one small ${topic.name} example that uses ${listPhrase(
        concepts.slice(0, 4),
      )}. Keep it runnable, then add one invalid or missing input and handle it deliberately.`;
  const criteria = hasCustomCriteria(topic)
    ? topic.completionCriteria.trim()
    : `You can explain ${listPhrase(
        concepts.slice(0, 3),
      )} in your own words and demonstrate them in a working ${topic.name} example without copying a tutorial.`;

  return {
    key: 'practice',
    title: 'Practice and completion',
    summary:
      'Turn the concepts into one small deliverable, then check it against the topic’s completion criteria.',
    estimatedMinutes: 0,
    exercise,
    miniProject:
      topic.difficulty === 'beginner'
        ? null
        : `Build a ${topic.name} mini-project that combines ${listPhrase(
            concepts,
          )} and includes a README plus one automated check.`,
    subtopics: [
      {
        key: 'practice-1',
        title: `Apply ${topic.name} end to end`,
        explanation: exercise,
        criteria,
        exercise,
        estimatedMinutes: 0,
      },
      {
        key: 'practice-2',
        title: 'Explain and review',
        explanation: `Explain ${topic.name} without notes, identify the parts you had to look up, and write down one thing you would change in your next implementation.`,
        criteria:
          'You can explain the topic in your own words and point to a working example.',
        exercise:
          'Write a short review: what you built, what broke, what you would do differently, and what is still unclear.',
        estimatedMinutes: 0,
      },
    ],
  };
}

function addEstimates(
  modules: LearningPlanModule[],
  totalMinutes: number,
): LearningPlanModule[] {
  const steps = modules.flatMap((module) => module.subtopics);
  const perStep = roundMinutes(totalMinutes / Math.max(1, steps.length));

  return modules.map((module) => {
    const subtopics = module.subtopics.map((subtopic) => ({
      ...subtopic,
      estimatedMinutes: perStep,
    }));
    return {
      ...module,
      subtopics,
      estimatedMinutes: subtopics.reduce(
        (sum, subtopic) => sum + subtopic.estimatedMinutes,
        0,
      ),
    };
  });
}

function buildLearningPlan(topic: LearningTopic): LearningPlan {
  const guidance = getGuidance(topic.phaseId);
  const phase = getPhase(topic.phaseId);
  const concepts = getConcepts(topic);
  const requestedModules =
    topic.difficulty === 'advanced' ? 4 : topic.difficulty === 'intermediate' ? 3 : 2;
  const groups = groupConcepts(concepts, requestedModules);
  const estimatedHours = Math.max(1, topic.estimatedHours ?? 8);
  const conceptMinutes = estimatedHours * 60 * 0.75;
  const practiceMinutes = estimatedHours * 60 * 0.25;

  const modules: LearningPlanModule[] = groups.map((group, index) => {
    const key = `m${index + 1}`;
    return {
      key,
      title: moduleTitle(index, groups.length),
      summary: `Key ideas: ${group.join(', ')}.`,
      estimatedMinutes: 0,
      exercise: `Combine ${group.join(
        ', ',
      )} into one small feature or script, then explain the result.`,
      miniProject:
        index === groups.length - 1 && topic.difficulty !== 'beginner'
          ? `Build a small ${topic.name} demo that uses ${group.join(
              ' and ',
            )}; include a README and one automated check.`
          : null,
      subtopics: group.map((concept, stepIndex) =>
        buildSubtopic(
          topic,
          concept,
          key,
          stepIndex,
          Math.round(conceptMinutes / Math.max(1, concepts.length)),
        ),
      ),
    };
  });

  modules.push(buildPracticeModule(topic, concepts));
  const estimated = addEstimates(
    modules,
    Math.max(30, conceptMinutes + practiceMinutes),
  );
  const totalMinutes = estimated.reduce(
    (sum, module) => sum + module.estimatedMinutes,
    0,
  );
  const dependents = getDependents(topic.key);
  const unlockText =
    dependents.length > 0
      ? `It unlocks ${dependents.join(', ')} and supports the rest of Phase ${phase.id}.`
      : `It is part of Phase ${phase.id}: ${phase.title}.`;
  const trackingText =
    topic.track === 'optional'
      ? 'This is optional specialisation work; it never blocks the required path.'
      : `It is ${topic.track} work in the curriculum.`;

  return {
    topicKey: topic.key,
    overview: `${topic.description} This plan breaks ${topic.name} into ${estimated.reduce(
      (sum, module) => sum + module.subtopics.length,
      0,
    )} ordered steps over roughly ${Math.round(totalMinutes / 60)} hours. Work through the modules in order and use each step’s check to decide whether you are ready to move on.`,
    whyItMatters: `${guidance.why} ${unlockText} ${trackingText}`,
    modules: estimated,
    commonMistakes: getCommonMistakes(topic),
    resources: getResources(topic),
    estimatedMinutes: totalMinutes,
  };
}

function projectStep(
  title: string,
  explanation: string,
  criteria: string,
  exercise: string,
): LearningPlanSubtopic {
  return {
    key: slugify(title) || 'step',
    title,
    explanation,
    criteria,
    exercise,
    estimatedMinutes: 0,
  };
}

function buildProjectPlan(topic: LearningTopic): LearningPlan {
  const guidance = getGuidance(topic.phaseId);
  const phase = getPhase(topic.phaseId);
  const deliverable =
    topic.exercise.trim() !== '' ? topic.exercise : `A working ${topic.name}`;
  const criteria =
    topic.completionCriteria.trim() !== ''
      ? topic.completionCriteria
      : 'The deliverable works, is tested, and can be explained.';
  const components = guidance.projectComponents;
  const modules: LearningPlanModule[] = [
    {
      key: 'm1',
      title: 'Scope and acceptance criteria',
      summary:
        'Decide what “done” means before writing code. A project without acceptance criteria becomes an endless demo.',
      estimatedMinutes: 0,
      exercise: 'Write a one-page scope and acceptance checklist.',
      miniProject: null,
      subtopics: [
        projectStep(
          'Write the project objective',
          `${topic.description} The objective must state the user problem, the expected outcome and what is explicitly out of scope.`,
          'One paragraph explains the problem, the outcome and the boundary.',
          'Write the objective and one sentence describing what you will not build.',
        ),
        projectStep(
          'List the required components',
          `Use the phase guidance as a starting point: ${components.join(
            ', ',
          )}. Then remove anything that is not needed for the deliverable: ${deliverable}`,
          'Every component has a reason to exist and a rough responsibility.',
          'Draw a component list and mark each item as required, optional or later.',
        ),
        projectStep(
          'Define acceptance criteria',
          `Turn the completion criteria into testable checks: ${criteria}`,
          'Each criterion can be demonstrated or tested without asking the author what they meant.',
          'Rewrite every vague criterion as a concrete check with an input and expected result.',
        ),
      ],
    },
    {
      key: 'm2',
      title: 'Prepare the implementation',
      summary:
        'Choose the smallest stack that meets the requirements, then design the data and test path before building.',
      estimatedMinutes: 0,
      exercise: 'Produce a short architecture and test plan.',
      miniProject: null,
      subtopics: [
        projectStep(
          'Choose the stack and constraints',
          `Pick technologies you can operate and explain. For this project, justify choices against ${components.join(
            ', ',
          )} rather than novelty.`,
          'Each major technology has a reason, a cost and a fallback.',
          'Write a decision table: requirement, chosen option, rejected alternative, reason.',
        ),
        projectStep(
          'Sketch the data and architecture',
          'Show the main components, their responsibilities, the data they own and the requests or events between them.',
          'The diagram has clear boundaries and no component with ambiguous ownership.',
          'Draw the component and data flow, then mark one failure point.',
        ),
        projectStep(
          'Plan the test approach',
          `Decide how you will prove the acceptance criteria. Include the critical path, one integration boundary and one failure case.`,
          'The test plan names what is tested, how it is tested and what a failure looks like.',
          'Write the three most important tests before implementation starts.',
        ),
      ],
    },
    {
      key: 'm3',
      title: 'Build and integrate',
      summary:
        'Build the smallest end-to-end path first, then add depth. Integrate early so interface problems appear before polish.',
      estimatedMinutes: 0,
      exercise: 'Keep a build log with decisions, blockers and measurements.',
      miniProject: deliverable,
      subtopics: [
        projectStep(
          'Implement the core path',
          `Build the shortest working path through the project. The first version should prove the main idea, not every edge case.`,
          'The core path works end to end with realistic sample data.',
          'Build a walking skeleton, run it, and record the first failing limitation.',
        ),
        projectStep(
          'Integrate the components',
          'Connect the pieces through explicit interfaces. Validate data at boundaries and keep error messages useful.',
          'Components communicate through defined contracts and integration failures are visible.',
          'Add one integration test or a scripted end-to-end check.',
        ),
        projectStep(
          'Handle failure and edge cases',
          `Test the failure paths that matter for ${topic.name}: invalid input, missing data, timeouts, permission errors and partial failure.`,
          'The project fails safely and tells the user or operator what happened.',
          'Break one dependency deliberately and verify the failure behaviour.',
        ),
        projectStep(
          'Polish the deliverable',
          'Improve the parts a reviewer will actually use: setup, empty states, error messages, naming and documentation.',
          'A new person can run the project from the README without asking you.',
          'Follow your own setup instructions on a clean environment.',
        ),
      ],
    },
    {
      key: 'm4',
      title: 'Test, document and deliver',
      summary:
        'A project is not complete until it can be run, tested and explained by someone else.',
      estimatedMinutes: 0,
      exercise: 'Run the acceptance checklist and record the evidence.',
      miniProject: null,
      subtopics: [
        projectStep(
          'Test against the completion criteria',
          `Revisit every acceptance criterion: ${criteria}`,
          'Every criterion has evidence: a test, a screenshot, a measurement or a reproducible command.',
          'Create an evidence table with criterion, result and remaining gap.',
        ),
        projectStep(
          'Write setup and decision notes',
          'Document prerequisites, setup, run commands, data setup, known limitations and the important design decisions.',
          'The README is enough for a new developer to run and evaluate the project.',
          'Ask someone to follow the README without your help, then fix the first confusion.',
        ),
        projectStep(
          'Review and demo',
          `Prepare a short demo that shows the deliverable, the hardest trade-off and the most important limitation.`,
          'The demo is honest about what works, what does not, and what you would do next.',
          'Record a five-minute walkthrough and list the next three improvements.',
        ),
      ],
    },
  ];

  const estimated = addEstimates(
    modules,
    Math.max(60, (topic.estimatedHours ?? 20) * 60),
  );
  const totalMinutes = estimated.reduce(
    (sum, module) => sum + module.estimatedMinutes,
    0,
  );

  return {
    topicKey: topic.key,
    overview: `${topic.description} This project plan treats the work as a real deliverable: define scope, prepare the implementation, build in stages, then test, document and review it.`,
    whyItMatters: `A practical project is how you prove you can apply Phase ${phase.id} (${phase.title}) under real constraints. ${guidance.why}`,
    modules: estimated,
    commonMistakes: getCommonMistakes(topic),
    resources: getResources(topic),
    estimatedMinutes: totalMinutes,
  };
}

const planCache = new Map<string, LearningPlan>();

function planCacheKey(topic: LearningTopic): string {
  return [
    topic.key,
    topic.id,
    topic.phaseId,
    topic.name,
    topic.description,
    topic.difficulty,
    topic.track,
    topic.type,
    topic.exercise,
    topic.completionCriteria,
    topic.estimatedHours ?? 'none',
  ].join('\u0001');
}

/** Built-in or generated plan for any topic, including custom topics. */
export function getLearningPlan(topic: LearningTopic): LearningPlan {
  const key = planCacheKey(topic);
  const cached = planCache.get(key);
  if (cached !== undefined) {
    return cached;
  }

  const plan =
    topic.type === 'project'
      ? buildProjectPlan(topic)
      : buildLearningPlan(topic);

  // Plans are immutable derived content; a small cache keeps roadmap
  // progress calculations from rebuilding every plan on each render.
  if (planCache.size > 600) {
    planCache.clear();
  }
  planCache.set(key, plan);
  return plan;
}

/** Stable key used in `LearningPlanState.completedStepKeys`. */
export function getPlanStepKey(
  moduleKey: string,
  subtopicKey: string,
): string {
  return `${moduleKey}:${subtopicKey}`;
}

/** Progress summary shared by the roadmap card and the detail page. */
export function getLearningPlanProgress(
  plan: LearningPlan,
  completedStepKeys: string[],
): LearningPlanProgress {
  const completed = new Set(completedStepKeys);
  const steps = plan.modules.flatMap((module) =>
    module.subtopics.map((subtopic) => ({
      module,
      subtopic,
      key: getPlanStepKey(module.key, subtopic.key),
    })),
  );
  const completedSteps = steps.filter((step) => completed.has(step.key)).length;
  const current = steps.find((step) => !completed.has(step.key)) ?? null;

  return {
    totalSteps: steps.length,
    completedSteps,
    percent:
      steps.length === 0
        ? 0
        : Math.round((completedSteps / steps.length) * 100),
    currentStep:
      current === null
        ? null
        : {
            key: current.key,
            moduleKey: current.module.key,
            moduleTitle: current.module.title,
            subtopicKey: current.subtopic.key,
            subtopicTitle: current.subtopic.title,
          },
  };
}
