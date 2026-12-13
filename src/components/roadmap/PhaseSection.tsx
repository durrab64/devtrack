import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import type {
  LearningPhase,
  LearningStatus,
  LearningTopic,
} from '../../types';
import type { TopicProgress } from '../../utils/learning';
import { Button, IconButton } from '../common/Button';
import { EmptyState } from '../common/EmptyState';
import { ProgressBar } from '../common/ProgressBar';
import { TopicCard } from './TopicCard';

interface PhaseSectionProps {
  phase: LearningPhase;
  topics: LearningTopic[];
  progress: TopicProgress;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onAddTopic: (phaseId: number) => void;
  onEditTopic: (topic: LearningTopic) => void;
  onDeleteTopic: (topic: LearningTopic) => void;
  onStatusChange: (topic: LearningTopic, status: LearningStatus) => void;
}

export function PhaseSection({
  phase,
  topics,
  progress,
  collapsed,
  onToggleCollapse,
  onAddTopic,
  onEditTopic,
  onDeleteTopic,
  onStatusChange,
}: PhaseSectionProps) {
  return (
    <section className="phase-section">
      <div className="phase-section__header">
        <span className="phase-section__index" aria-hidden="true">
          {phase.id}
        </span>

        <div className="phase-section__info">
          <h2 className="phase-section__title">{phase.title}</h2>
          <p className="phase-section__description">{phase.description}</p>
        </div>

        <div className="phase-section__right">
          <div className="phase-section__count">
            <strong>{progress.percent}%</strong>
            <span>
              {progress.completed}/{progress.total} items
            </span>
          </div>

          <Button
            size="sm"
            icon={<Plus size={14} />}
            onClick={() => onAddTopic(phase.id)}
          >
            Add topic
          </Button>

          <IconButton
            label={
              collapsed
                ? `Expand ${phase.title}`
                : `Collapse ${phase.title}`
            }
            onClick={onToggleCollapse}
          >
            {collapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </IconButton>
        </div>
      </div>

      <ProgressBar
        value={progress.percent}
        tone={progress.percent === 100 ? 'success' : 'accent'}
        size="sm"
        label={`${phase.title} progress`}
      />

      <details className="phase-section__details">
        <summary>Phase plan and completion criteria</summary>
        <div className="phase-section__details-body">
          <div className="phase-section__detail">
            <span>Prerequisites</span>
            <p>
              {phase.prerequisites.length > 0
                ? phase.prerequisites.join(', ')
                : 'None — start here.'}
            </p>
          </div>

          <div className="phase-section__detail">
            <span>Estimated effort</span>
            <p>~{phase.estimatedHours} hours (estimate, not a deadline)</p>
          </div>

          <div className="phase-section__detail">
            <span>Practical projects</span>
            <p>
              {phase.projects.length}{' '}
              {phase.projects.length === 1 ? 'project' : 'projects'} tracked as
              project items below.
            </p>
          </div>

          <div className="phase-section__detail">
            <span>Learning objectives</span>
            <ul>
              {phase.objectives.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          </div>

          <div className="phase-section__detail">
            <span>Completion criteria</span>
            <ul>
              {phase.completionCriteria.map((criterion) => (
                <li key={criterion}>{criterion}</li>
              ))}
            </ul>
          </div>
        </div>
      </details>

      {!collapsed && (
        <div className="phase-section__body">
          {topics.length > 0 ? (
            <div className="topic-grid">
              {topics.map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  onEdit={onEditTopic}
                  onDelete={onDeleteTopic}
                  onStatusChange={onStatusChange}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              compact
              icon={<Plus size={18} />}
              title="No topics in this phase"
              message="Add a topic to start tracking this part of your roadmap."
              action={
                <Button size="sm" onClick={() => onAddTopic(phase.id)}>
                  Add topic
                </Button>
              }
            />
          )}
        </div>
      )}
    </section>
  );
}
