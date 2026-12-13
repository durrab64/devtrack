import {
  ExternalLink,
  ListChecks,
  Pencil,
  Play,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { LearningStatus, LearningTopic, LearningTrack } from '../../types';
import { getTopicNameByKey } from '../../services/curriculum';
import {
  getLearningPlan,
  getLearningPlanProgress,
} from '../../services/learningPlans';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import {
  DIFFICULTY_LABELS,
  LEARNING_PLAN_STATUS_LABELS,
  LEARNING_STATUS_LABELS,
  LEARNING_STATUS_OPTIONS,
  PRIORITY_LABELS,
  TRACK_LABELS,
} from '../../utils/constants';
import { formatDate } from '../../utils/date';
import { Badge } from '../common/Badge';
import type { BadgeTone } from '../common/Badge';
import { Button, IconButton } from '../common/Button';
import { ProgressBar } from '../common/ProgressBar';

interface TopicCardProps {
  topic: LearningTopic;
  onEdit: (topic: LearningTopic) => void;
  onDelete: (topic: LearningTopic) => void;
  onStatusChange: (topic: LearningTopic, status: LearningStatus) => void;
}

function difficultyTone(difficulty: LearningTopic['difficulty']): BadgeTone {
  switch (difficulty) {
    case 'beginner':
      return 'success';
    case 'intermediate':
      return 'info';
    case 'advanced':
      return 'warning';
  }
}

function priorityTone(priority: LearningTopic['priority']): BadgeTone {
  switch (priority) {
    case 'low':
      return 'neutral';
    case 'medium':
      return 'info';
    case 'high':
      return 'warning';
    case 'urgent':
      return 'danger';
  }
}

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

function prerequisiteLabel(key: string): string {
  return getTopicNameByKey(key) ?? key;
}

export function TopicCard({
  topic,
  onEdit,
  onDelete,
  onStatusChange,
}: TopicCardProps) {
  const navigate = useNavigate();
  const { startLearningPlan } = useApp();
  const { showToast } = useToast();
  const planProgress =
    topic.learningPlan === null
      ? null
      : getLearningPlanProgress(
          getLearningPlan(topic),
          topic.learningPlan.completedStepKeys,
        );
  const planLabel =
    topic.learningPlan === null
      ? 'Start learning'
      : topic.learningPlan.status === 'completed'
        ? 'Review plan'
        : 'Continue plan';

  function openPlan() {
    navigate(`/roadmap/${topic.id}`);
  }

  function startPlan() {
    if (topic.learningPlan === null) {
      startLearningPlan(topic.id);
      showToast(
        `Learning plan started for "${topic.name}". Tasks were added to My Tasks.`,
      );
    }
    navigate(`/roadmap/${topic.id}`);
  }

  return (
    <article
      className={`topic-card${
        topic.status === 'completed' ? ' topic-card--completed' : ''
      }`}
    >
      <div className="topic-card__top">
        <div className="topic-card__badges">
          <Badge tone={trackTone(topic.track)}>
            {TRACK_LABELS[topic.track]}
          </Badge>
          {topic.type === 'project' && (
            <Badge tone="info">Practical project</Badge>
          )}
          <Badge tone={difficultyTone(topic.difficulty)}>
            {DIFFICULTY_LABELS[topic.difficulty]}
          </Badge>
          <Badge tone={priorityTone(topic.priority)}>
            {PRIORITY_LABELS[topic.priority]}
          </Badge>
        </div>

        <div className="topic-card__actions">
          <IconButton
            label={`Edit ${topic.name}`}
            size="sm"
            onClick={() => onEdit(topic)}
          >
            <Pencil size={14} />
          </IconButton>
          <IconButton
            label={`Delete ${topic.name}`}
            size="sm"
            variant="danger"
            onClick={() => onDelete(topic)}
          >
            <Trash2 size={14} />
          </IconButton>
        </div>
      </div>

      <button
        type="button"
        className="topic-card__title"
        onClick={openPlan}
      >
        {topic.name}
      </button>

      {topic.description !== '' && (
        <p className="topic-card__description">{topic.description}</p>
      )}

      {(topic.prerequisites.length > 0 ||
        topic.exercise !== '' ||
        topic.completionCriteria !== '' ||
        topic.estimatedHours !== null) && (
        <details className="topic-card__details">
          <summary>Details and completion criteria</summary>
          <div className="topic-card__details-body">
            <p className="topic-card__meta">
              <span>Estimated effort</span>
              <strong>
                {topic.estimatedHours !== null
                  ? `~${topic.estimatedHours} hours (estimate)`
                  : 'Not estimated'}
              </strong>
            </p>

            {topic.prerequisites.length > 0 && (
              <div className="topic-card__meta-block">
                <span>Prerequisites</span>
                <ul>
                  {topic.prerequisites.map((key) => (
                    <li key={key}>{prerequisiteLabel(key)}</li>
                  ))}
                </ul>
              </div>
            )}

            {topic.exercise !== '' && (
              <div className="topic-card__meta-block">
                <span>Practical exercise</span>
                <p>{topic.exercise}</p>
              </div>
            )}

            {topic.completionCriteria !== '' && (
              <div className="topic-card__meta-block">
                <span>Completion criteria</span>
                <p>{topic.completionCriteria}</p>
              </div>
            )}
          </div>
        </details>
      )}

      {topic.resources.length > 0 && (
        <ul className="topic-card__resources">
          {topic.resources.map((resource) => (
            <li key={resource.id}>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                title={resource.title}
              >
                <ExternalLink size={12} aria-hidden="true" />
                {resource.title}
              </a>
            </li>
          ))}
        </ul>
      )}

      <div className="topic-card__plan">
        <div className="topic-card__plan-info">
          <span>
            {topic.learningPlan !== null
              ? `${LEARNING_PLAN_STATUS_LABELS[topic.learningPlan.status]} · ${
                  planProgress?.percent ?? 0
                }% complete`
              : 'Structured syllabus with linked tasks'}
          </span>
          {planProgress !== null && (
            <ProgressBar
              value={planProgress.percent}
              tone={planProgress.percent === 100 ? 'success' : 'teal'}
              size="sm"
              label={`${topic.name} plan progress`}
            />
          )}
        </div>
        <Button
          size="sm"
          variant={topic.learningPlan === null ? 'primary' : 'secondary'}
          icon={
            topic.learningPlan === null ? (
              <Play size={13} />
            ) : (
              <ListChecks size={14} />
            )
          }
          onClick={topic.learningPlan === null ? startPlan : openPlan}
        >
          {planLabel}
        </Button>
      </div>

      <div className="topic-card__footer">
        <label className="topic-card__status">
          <span className="sr-only">Status for {topic.name}</span>
          <select
            className={`status-select status-select--${topic.status}`}
            value={topic.status}
            onChange={(event) =>
              onStatusChange(topic, event.target.value as LearningStatus)
            }
            aria-label={`Learning status for ${topic.name}`}
          >
            {LEARNING_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.value === topic.status
                  ? LEARNING_STATUS_LABELS[option.value]
                  : option.label}
              </option>
            ))}
          </select>
        </label>

        <span className="topic-card__dates">
          {topic.completedAt !== null
            ? `Completed ${formatDate(topic.completedAt, 'MMM d, yyyy')}`
            : topic.startDate !== null
              ? `Started ${formatDate(topic.startDate, 'MMM d, yyyy')}`
              : 'Not started'}
        </span>
      </div>
    </article>
  );
}
