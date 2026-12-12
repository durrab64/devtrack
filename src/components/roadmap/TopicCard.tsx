import {
  ExternalLink,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { LearningStatus, LearningTopic } from '../../types';
import {
  DIFFICULTY_LABELS,
  LEARNING_STATUS_LABELS,
  LEARNING_STATUS_OPTIONS,
  PRIORITY_LABELS,
} from '../../utils/constants';
import { formatDate } from '../../utils/date';
import { Badge } from '../common/Badge';
import type { BadgeTone } from '../common/Badge';
import { IconButton } from '../common/Button';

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

export function TopicCard({
  topic,
  onEdit,
  onDelete,
  onStatusChange,
}: TopicCardProps) {
  return (
    <article
      className={`topic-card${
        topic.status === 'completed' ? ' topic-card--completed' : ''
      }`}
    >
      <div className="topic-card__top">
        <div className="topic-card__badges">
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
        onClick={() => onEdit(topic)}
      >
        {topic.name}
      </button>

      {topic.description !== '' && (
        <p className="topic-card__description">{topic.description}</p>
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
