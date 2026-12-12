import { ArrowRight, CalendarRange, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import type { Project } from '../../types';
import { PROJECT_STATUS_LABELS } from '../../utils/constants';
import { formatDate } from '../../utils/date';
import { getProjectProgress } from '../../utils/projects';
import { Badge } from '../common/Badge';
import type { BadgeTone } from '../common/Badge';
import { IconButton } from '../common/Button';
import { ProgressBar } from '../common/ProgressBar';

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

function statusTone(status: Project['status']): BadgeTone {
  switch (status) {
    case 'planning':
      return 'neutral';
    case 'active':
      return 'info';
    case 'on-hold':
      return 'warning';
    case 'completed':
      return 'success';
  }
}

export function ProjectCard({
  project,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  const { tasks } = useApp();
  const progress = getProjectProgress(project.id, tasks);

  return (
    <article className="project-card">
      <div className="project-card__header">
        <div className="project-card__title-group">
          <Link to={`/projects/${project.id}`} className="project-card__title">
            {project.title}
          </Link>
          <Badge tone={statusTone(project.status)} dot>
            {PROJECT_STATUS_LABELS[project.status]}
          </Badge>
        </div>

        <div className="project-card__actions">
          <IconButton
            label={`Edit ${project.title}`}
            size="sm"
            onClick={() => onEdit(project)}
          >
            <Pencil size={15} />
          </IconButton>
          <IconButton
            label={`Delete ${project.title}`}
            size="sm"
            variant="danger"
            onClick={() => onDelete(project)}
          >
            <Trash2 size={15} />
          </IconButton>
        </div>
      </div>

      <p className="project-card__description">
        {project.description !== ''
          ? project.description
          : 'No description provided.'}
      </p>

      <div className="project-card__progress">
        <div className="project-card__progress-labels">
          <span>Progress</span>
          <strong>{progress.percent}%</strong>
        </div>
        <ProgressBar
          value={progress.percent}
          tone={project.status === 'completed' ? 'success' : 'accent'}
          size="sm"
          label={`${project.title} progress`}
        />
        <p className="project-card__task-count">
          {progress.completedTasks} of {progress.totalTasks} tasks completed
        </p>
      </div>

      <div className="project-card__footer">
        <span className="project-card__dates">
          <CalendarRange size={14} aria-hidden="true" />
          {formatDate(project.startDate, 'MMM d')} —{' '}
          {formatDate(project.targetDate, 'MMM d, yyyy')}
        </span>
        <Link
          to={`/projects/${project.id}`}
          className="project-card__open"
          aria-label={`Open project ${project.title}`}
        >
          Open <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
