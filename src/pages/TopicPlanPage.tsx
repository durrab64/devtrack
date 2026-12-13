import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Lightbulb,
  ListChecks,
  Pause,
  Pencil,
  Play,
  Square,
  Target,
} from 'lucide-react';
import { Badge } from '../components/common/Badge';
import type { BadgeTone } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ProgressBar } from '../components/common/ProgressBar';
import { TopicFormModal } from '../components/roadmap/TopicFormModal';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  getLearningPlan,
  getLearningPlanProgress,
  getPlanStepKey,
} from '../services/learningPlans';
import { LEARNING_PHASES } from '../services/seedData';
import { getTopicNameByKey } from '../services/curriculum';
import type {
  LearningPlanStatus,
  LearningTopic,
  LearningTrack,
} from '../types';
import {
  DIFFICULTY_LABELS,
  LEARNING_PLAN_STATUS_LABELS,
  PRIORITY_LABELS,
  TRACK_LABELS,
} from '../utils/constants';

function trackTone(track: LearningTrack): BadgeTone {
  switch (track) {
    case 'core':
      return 'accent';
    case 'advanced':
      return 'warning';
    case 'optional':
      return 'neutral';
  }
}

function planTone(status: LearningPlanStatus | null): BadgeTone {
  switch (status) {
    case 'completed':
      return 'success';
    case 'paused':
      return 'warning';
    case 'stopped':
      return 'neutral';
    case 'active':
      return 'accent';
    default:
      return 'neutral';
  }
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) {
    return `~${minutes} min`;
  }
  const hours = minutes / 60;
  return `~${hours % 1 === 0 ? hours.toFixed(0) : hours.toFixed(1)} h`;
}

export function TopicPlanPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const {
    topics,
    tasks,
    startLearningPlan,
    resumeLearningPlan,
    pauseLearningPlan,
    stopLearningPlan,
    toggleLearningStep,
  } = useApp();
  const { showToast } = useToast();

  const topic = topics.find((item) => item.id === topicId);
  const [editOpen, setEditOpen] = useState(false);

  useDocumentTitle(topic !== undefined ? `${topic.name} plan` : 'Learning plan');

  if (topic === undefined) {
    return (
      <div className="page">
        <EmptyState
          icon={<BookOpen size={24} />}
          title="Learning topic not found"
          message="This topic may have been deleted or the link may be out of date."
          action={
            <Link className="btn btn--primary btn--md" to="/roadmap">
              Back to roadmap
            </Link>
          }
        />
      </div>
    );
  }

  const plan = getLearningPlan(topic);
  const activeTopicId = topic.id;
  const state = topic.learningPlan;
  const progress = getLearningPlanProgress(
    plan,
    state?.completedStepKeys ?? [],
  );
  const completedKeys = new Set(state?.completedStepKeys ?? []);
  const phase = LEARNING_PHASES.find((item) => item.id === topic.phaseId);
  const linkedTasks = tasks.filter(
    (task) => task.learningTask?.topicId === topic.id,
  );
  const completedTasks = linkedTasks.filter(
    (task) => task.status === 'completed',
  ).length;
  const canTrack = state !== null;
  const planStatus = state?.status ?? null;

  const resources = [...plan.resources, ...topic.resources].filter(
    (resource, index, list) =>
      list.findIndex((item) => item.url === resource.url) === index,
  );

  function startOrResume() {
    if (state === null) {
      startLearningPlan(activeTopicId);
      showToast('Learning plan started. Linked tasks were added to My Tasks.');
    } else {
      resumeLearningPlan(activeTopicId);
      showToast('Learning plan resumed.');
    }
  }

  function handlePause() {
    pauseLearningPlan(activeTopicId);
    showToast('Learning plan paused. Your completed steps are kept.', 'info');
  }

  function handleStop() {
    stopLearningPlan(activeTopicId);
    showToast('Learning plan stopped. You can resume it later.', 'info');
  }

  function handleStep(topicData: LearningTopic, moduleKey: string, subtopicKey: string) {
    toggleLearningStep(topicData.id, moduleKey, subtopicKey);
  }

  return (
    <div className="page">
      <Link className="back-link" to="/roadmap">
        <ArrowLeft size={15} />
        Back to roadmap
      </Link>

      <section className="plan-hero" aria-label={`${topic.name} learning plan`}>
        <div className="plan-hero__main">
          <div className="plan-hero__badges">
            <Badge tone={trackTone(topic.track)}>
              {TRACK_LABELS[topic.track]}
            </Badge>
            {topic.type === 'project' && <Badge tone="info">Practical project</Badge>}
            <Badge tone="info">{DIFFICULTY_LABELS[topic.difficulty]}</Badge>
            <Badge
              tone={
                topic.priority === 'urgent'
                  ? 'danger'
                  : topic.priority === 'high'
                    ? 'warning'
                    : 'neutral'
              }
            >
              {PRIORITY_LABELS[topic.priority]}
            </Badge>
            <Badge tone={planTone(planStatus)} dot>
              {planStatus === null
                ? 'Plan not started'
                : LEARNING_PLAN_STATUS_LABELS[planStatus]}
            </Badge>
          </div>

          <p className="plan-hero__eyebrow">
            Phase {topic.phaseId}
            {phase !== undefined ? ` · ${phase.title}` : ''}
          </p>
          <h1 className="plan-hero__title">{topic.name}</h1>
          <p className="plan-hero__description">{plan.overview}</p>

          <div className="plan-hero__stats">
            <span>
              <Clock3 size={14} aria-hidden="true" />
              {formatMinutes(plan.estimatedMinutes)} study time
            </span>
            <span>
              <ListChecks size={14} aria-hidden="true" />
              {progress.completedSteps}/{progress.totalSteps} steps
            </span>
            <span>
              <BookOpen size={14} aria-hidden="true" />
              {plan.modules.length} modules
            </span>
            <span>
              <Target size={14} aria-hidden="true" />
              {completedTasks}/{linkedTasks.length} linked tasks
            </span>
          </div>
        </div>

        <div className="plan-hero__side">
          <div className="plan-hero__progress">
            <strong>{progress.percent}%</strong>
            <span>plan complete</span>
          </div>
          <ProgressBar
            value={progress.percent}
            tone={progress.percent === 100 ? 'success' : 'teal'}
            label={`${topic.name} plan progress`}
          />

          {progress.currentStep !== null && planStatus !== 'completed' && (
            <p className="plan-hero__current">
              <span>Next step</span>
              <strong>{progress.currentStep.subtopicTitle}</strong>
              <small>{progress.currentStep.moduleTitle}</small>
            </p>
          )}

          <div className="plan-hero__actions">
            {planStatus === null || planStatus === 'stopped' || planStatus === 'paused' ? (
              <Button
                variant="primary"
                icon={<Play size={15} />}
                onClick={startOrResume}
              >
                {planStatus === null ? 'Start learning' : 'Resume plan'}
              </Button>
            ) : null}

            {planStatus === 'active' && (
              <Button icon={<Pause size={15} />} onClick={handlePause}>
                Pause
              </Button>
            )}

            {(planStatus === 'active' || planStatus === 'paused') && (
              <Button
                variant="ghost"
                icon={<Square size={14} />}
                onClick={handleStop}
              >
                Stop
              </Button>
            )}

            <Button
              variant="ghost"
              icon={<Pencil size={14} />}
              onClick={() => setEditOpen(true)}
            >
              Edit topic
            </Button>
          </div>
        </div>
      </section>

      {planStatus === null && (
        <div className="plan-callout">
          <Lightbulb size={18} aria-hidden="true" />
          <div>
            <strong>Start the plan when you are ready to work on it.</strong>
            <p>
              Starting creates one task per step in My Tasks, links them to this
              topic, and tracks progress in both places. Nothing is marked
              complete automatically.
            </p>
          </div>
        </div>
      )}

      <div className="plan-layout">
        <div className="plan-main">
          <section className="plan-section">
            <div className="plan-section__header">
              <div>
                <h2>Syllabus</h2>
                <p>
                  Work through the modules in order. Each step has an explanation,
                  a practical exercise and a check you can use to decide whether
                  to move on.
                </p>
              </div>
            </div>

            <div className="plan-modules">
              {plan.modules.map((module, moduleIndex) => {
                const moduleSteps = module.subtopics.map((subtopic) =>
                  getPlanStepKey(module.key, subtopic.key),
                );
                const moduleCompleted = moduleSteps.filter((key) =>
                  completedKeys.has(key),
                ).length;

                return (
                  <section className="plan-module" key={module.key}>
                    <header className="plan-module__header">
                      <span className="plan-module__index" aria-hidden="true">
                        {moduleIndex + 1}
                      </span>
                      <div className="plan-module__heading">
                        <h3>{module.title}</h3>
                        <p>{module.summary}</p>
                      </div>
                      <div className="plan-module__meta">
                        <strong>
                          {moduleCompleted}/{module.subtopics.length}
                        </strong>
                        <span>{formatMinutes(module.estimatedMinutes)}</span>
                      </div>
                    </header>

                    <div className="plan-module__brief">
                      <p>
                        <span>Module exercise</span>
                        {module.exercise}
                      </p>
                      {module.miniProject !== null && (
                        <p>
                          <span>Mini-project</span>
                          {module.miniProject}
                        </p>
                      )}
                    </div>

                    <ol className="plan-steps">
                      {module.subtopics.map((subtopic) => {
                        const stepKey = getPlanStepKey(module.key, subtopic.key);
                        const done = completedKeys.has(stepKey);
                        const isCurrent = progress.currentStep?.key === stepKey;

                        return (
                          <li
                            key={subtopic.key}
                            className={[
                              'plan-step',
                              done ? 'plan-step--done' : '',
                              isCurrent ? 'plan-step--current' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            <input
                              type="checkbox"
                              className="task-checkbox plan-step__checkbox"
                              checked={done}
                              disabled={!canTrack}
                              onChange={() =>
                                handleStep(topic, module.key, subtopic.key)
                              }
                              aria-label={
                                done
                                  ? `Mark ${subtopic.title} as not complete`
                                  : `Mark ${subtopic.title} as complete`
                              }
                            />

                            <div className="plan-step__body">
                              <div className="plan-step__top">
                                <h4>{subtopic.title}</h4>
                                <span className="plan-step__time">
                                  {formatMinutes(subtopic.estimatedMinutes)}
                                </span>
                              </div>
                              <p className="plan-step__explanation">
                                {subtopic.explanation}
                              </p>
                              <p className="plan-step__detail">
                                <strong>Exercise</strong>
                                {subtopic.exercise}
                              </p>
                              <p className="plan-step__detail">
                                <strong>Completion check</strong>
                                {subtopic.criteria}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="plan-side">
          <section className="plan-card">
            <h2>
              <Target size={16} aria-hidden="true" />
              Why it matters
            </h2>
            <p>{plan.whyItMatters}</p>
          </section>

          <section className="plan-card">
            <h2>
              <ListChecks size={16} aria-hidden="true" />
              Completion criteria
            </h2>
            <p>
              {topic.completionCriteria.trim() !== ''
                ? topic.completionCriteria
                : `You can explain and demonstrate ${topic.name} in a working example.`}
            </p>
            <p className="plan-card__muted">
              The topic is marked complete only when all {progress.totalSteps}{' '}
              plan steps are checked — starting or opening the plan never
              completes it for you.
            </p>
          </section>

          <section className="plan-card">
            <h2>
              <BookOpen size={16} aria-hidden="true" />
              Prerequisites
            </h2>
            {topic.prerequisites.length === 0 ? (
              <p className="plan-card__muted">
                None. This is a starting point in the roadmap.
              </p>
            ) : (
              <ul className="plan-links">
                {topic.prerequisites.map((key) => {
                  const prerequisite = topics.find((item) => item.key === key);
                  return (
                    <li key={key}>
                      {prerequisite !== undefined ? (
                        <Link to={`/roadmap/${prerequisite.id}`}>
                          {prerequisite.name}
                        </Link>
                      ) : (
                        <span>{getTopicNameByKey(key) ?? key}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="plan-card">
            <h2>
              <Lightbulb size={16} aria-hidden="true" />
              Key ideas
            </h2>
            <ul className="plan-list">
              {plan.modules.map((module) => (
                <li key={module.key}>
                  <strong>{module.title}:</strong> {module.summary}
                </li>
              ))}
            </ul>
          </section>

          <section className="plan-card">
            <h2>
              <AlertTriangle size={16} aria-hidden="true" />
              Common mistakes
            </h2>
            <ul className="plan-list plan-list--warning">
              {plan.commonMistakes.map((mistake) => (
                <li key={mistake}>{mistake}</li>
              ))}
            </ul>
          </section>

          <section className="plan-card">
            <h2>
              <ExternalLink size={16} aria-hidden="true" />
              Resources
            </h2>
            <ul className="plan-links">
              {resources.map((resource) => (
                <li key={resource.id}>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {resource.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="plan-card">
            <h2>
              <CheckCircle2 size={16} aria-hidden="true" />
              Your notes
            </h2>
            {topic.notes.trim() !== '' ? (
              <p className="plan-card__notes">{topic.notes}</p>
            ) : (
              <p className="plan-card__muted">
                No notes yet. Add key ideas and open questions from the Edit
                topic dialog.
              </p>
            )}
          </section>
        </aside>
      </div>

      <TopicFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        topic={topic}
      />
    </div>
  );
}
