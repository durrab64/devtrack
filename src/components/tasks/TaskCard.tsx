import { Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import type { Task, TaskCategory } from '../../types';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '../../utils/constants';
import { formatTime, getDueDateLabel } from '../../utils/date';
import { isTaskOverdue } from '../../utils/tasks';
import { Badge } from '../common/Badge';
import type { BadgeTone } from '../common/Badge';
import { IconButton } from '../common/Button';

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  compact?: boolean;
}

function priorityTone(priority: Task['priority']): BadgeTone {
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

function categoryTone(category: TaskCategory): BadgeTone {
  return category === 'personal' || category === 'university'
    ? 'accent'
    : 'neutral';
}

export function TaskCard({
  task,
  onEdit,
  onDelete,
  compact = false,
}: TaskCardProps) {
  const { toggleTaskCompleted, projects, topics } = useApp();

  const isCompleted = task.status === 'completed';
  const overdue = isTaskOverdue(task);
  const project = projects.find((item) => item.id === task.projectId);
  const dueText = getDueDateLabel(task.dueDate);
  const timeText = formatTime(task.dueTime);
  const link = task.learningTask;
  const linkedTopic =
    link === null
      ? undefined
      : topics.find((topic) => topic.id === link.topicId);

  return (
    <article
      className={[
        'task-card',
        compact ? 'task-card--compact' : '',
        isCompleted ? 'task-card--completed' : '',
        overdue ? 'task-card--overdue' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <input
        type="checkbox"
        className="task-checkbox"
        checked={isCompleted}
        onChange={() => toggleTaskCompleted(task.id)}
        aria-label={
          isCompleted
            ? `Reopen task: ${task.title}`
            : `Complete task: ${task.title}`
        }
      />

      <div className="task-card__content">
        <div className="task-card__top">
          {onEdit !== undefined ? (
            <button
              type="button"
              className="task-card__title-button"
              onClick={() => onEdit(task)}
            >
              {task.title}
            </button>
          ) : (
            <span className="task-card__title">{task.title}</span>
          )}

          <div className="task-card__badges">
            <Badge tone={priorityTone(task.priority)}>
              {PRIORITY_LABELS[task.priority]}
            </Badge>
            {!compact && (
              <Badge tone={categoryTone(task.category)}>
                {CATEGORY_LABELS[task.category]}
              </Badge>
            )}
            {task.status === 'in-progress' && (
              <Badge tone="accent">In progress</Badge>
            )}
            {link !== null && <Badge tone="accent">Learning plan</Badge>}
          </div>
        </div>

        {!compact && task.description !== '' && (
          <p className="task-card__description">{task.description}</p>
        )}

        {!compact && link !== null && (
          <div className="task-card__learning">
            <p className="task-card__learning-parent">
              <span>Parent topic</span>
              {linkedTopic !== undefined ? (
                <Link to={`/roadmap/${linkedTopic.id}`}>
                  {linkedTopic.name}
                </Link>
              ) : (
                <span>{link.topicName !== '' ? link.topicName : 'Deleted topic'}</span>
              )}
              <span className="task-card__learning-separator" aria-hidden="true">
                /
              </span>
              <span>{link.moduleTitle}</span>
            </p>
            <p className="task-card__learning-step">{link.subtopicTitle}</p>
            <p className="task-card__learning-criteria">
              <strong>Completion check</strong>
              {link.completionCriteria}
            </p>
            <p className="task-card__learning-meta">
              <span>~{link.estimatedMinutes} min</span>
              {link.resourceUrl !== null && (
                <a
                  href={link.resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.resourceTitle ?? 'Open resource'}
                </a>
              )}
              {linkedTopic !== undefined && (
                <Link to={`/roadmap/${linkedTopic.id}`}>Open plan</Link>
              )}
            </p>
          </div>
        )}

        <div className="task-card__meta">
          {task.dueDate !== null ? (
            <span className={`task-card__meta-item${overdue ? ' is-overdue' : ''}`}>
              {dueText}
              {timeText !== '' && ` · ${timeText}`}
            </span>
          ) : (
            <span className="task-card__meta-item task-card__meta-item--muted">
              No due date
            </span>
          )}

          {project !== undefined && (
            <span className="task-card__meta-item">
              <span className="task-card__project-dot" aria-hidden="true" />
              {project.title}
            </span>
          )}

          {task.tags.slice(0, 4).map((tag) => (
            <span className="task-tag" key={tag}>
              #{tag}
            </span>
          ))}
          {task.tags.length > 4 && (
            <span className="task-tag">+{task.tags.length - 4}</span>
          )}
        </div>
      </div>

      {!compact && (onEdit !== undefined || onDelete !== undefined) && (
        <div className="task-card__actions">
          {onEdit !== undefined && (
            <IconButton
              label={`Edit ${task.title}`}
              size="sm"
              onClick={() => onEdit(task)}
            >
              <Pencil size={15} />
            </IconButton>
          )}
          {onDelete !== undefined && (
            <IconButton
              label={`Delete ${task.title}`}
              size="sm"
              variant="danger"
              onClick={() => onDelete(task)}
            >
              <Trash2 size={15} />
            </IconButton>
          )}
        </div>
      )}
    </article>
  );
}
