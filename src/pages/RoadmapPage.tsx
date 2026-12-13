import { useState } from 'react';
import { GraduationCap, Search } from 'lucide-react';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { ProgressBar } from '../components/common/ProgressBar';
import { SearchInput } from '../components/common/SearchInput';
import { PhaseSection } from '../components/roadmap/PhaseSection';
import { TopicFormModal } from '../components/roadmap/TopicFormModal';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { LEARNING_PHASES } from '../services/seedData';
import type {
  LearningStatus,
  LearningTopic,
  LearningTrack,
} from '../types';
import { LEARNING_STATUS_OPTIONS, TRACK_OPTIONS } from '../utils/constants';
import {
  countByLearningStatus,
  getCurrentPhase,
  getNextRecommendedTopic,
  getOverallLearningProgress,
  getPhaseProgress,
  getTopicsForPhase,
  getTrackProgress,
} from '../utils/learning';

export function RoadmapPage() {
  useDocumentTitle('Learning Roadmap');

  const { topics, updateTopic, deleteTopic } = useApp();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LearningStatus | 'all'>(
    'all',
  );
  const [trackFilter, setTrackFilter] = useState<LearningTrack | 'all'>('all');
  const [collapsedPhases, setCollapsedPhases] = useState<number[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<LearningTopic | null>(null);
  const [defaultPhaseId, setDefaultPhaseId] = useState(1);
  const [deletingTopic, setDeletingTopic] = useState<LearningTopic | null>(
    null,
  );

  const overall = getOverallLearningProgress(topics);
  const currentPhase = getCurrentPhase(topics);
  const statusCounts = countByLearningStatus(topics);
  const coreProgress = getTrackProgress(topics, 'core');
  const nextTopic = getNextRecommendedTopic(topics);

  const isFiltering =
    search.trim() !== '' || statusFilter !== 'all' || trackFilter !== 'all';
  const term = search.trim().toLowerCase();

  const visibleTopics = topics.filter((topic) => {
    const matchesStatus =
      statusFilter === 'all' || topic.status === statusFilter;
    const matchesTrack = trackFilter === 'all' || topic.track === trackFilter;
    const haystack =
      `${topic.name} ${topic.description} ${topic.notes}`.toLowerCase();
    return (
      matchesStatus &&
      matchesTrack &&
      (term === '' || haystack.includes(term))
    );
  });

  const phasesToRender = isFiltering
    ? LEARNING_PHASES.filter(
        (phase) =>
          visibleTopics.filter((topic) => topic.phaseId === phase.id)
            .length > 0,
      )
    : LEARNING_PHASES;

  function togglePhase(phaseId: number) {
    setCollapsedPhases((current) =>
      current.includes(phaseId)
        ? current.filter((id) => id !== phaseId)
        : [...current, phaseId],
    );
  }

  function openAddTopic(phaseId: number) {
    setEditingTopic(null);
    setDefaultPhaseId(phaseId);
    setFormOpen(true);
  }

  function openEditTopic(topic: LearningTopic) {
    setEditingTopic(topic);
    setDefaultPhaseId(topic.phaseId);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingTopic(null);
  }

  function handleStatusChange(
    topic: LearningTopic,
    status: LearningStatus,
  ) {
    updateTopic(topic.id, { status });
    if (status === 'completed') {
      showToast(`"${topic.name}" marked as completed.`);
    } else {
      showToast('Learning status updated.', 'info');
    }
  }

  function confirmDelete() {
    if (deletingTopic === null) {
      return;
    }
    deleteTopic(deletingTopic.id);
    showToast('Topic removed from the roadmap.');
    setDeletingTopic(null);
  }

  function clearFilters() {
    setSearch('');
    setStatusFilter('all');
    setTrackFilter('all');
  }

  return (
    <div className="page">
      <PageHeader
        title="Learning Roadmap"
        description="A dependency-based engineering curriculum for the 2027–2028 FYP. Progress is manual, optional work never blocks the core path, and effort values are estimates."
        actions={
          <Button
            variant="primary"
            icon={<GraduationCap size={16} />}
            onClick={() => openAddTopic(1)}
          >
            Add topic
          </Button>
        }
      />

      <section className="learning-summary" aria-label="Learning progress">
        <div className="learning-summary__main">
          <p className="learning-summary__eyebrow">Overall progress</p>
          <div className="learning-summary__numbers">
            <strong>{overall.percent}%</strong>
            <span>
              {overall.completed} of {overall.total} items completed
            </span>
          </div>
          <ProgressBar
            value={overall.percent}
            tone="teal"
            label="Overall learning progress"
          />
        </div>

        <div className="learning-summary__stats">
          <div className="learning-summary__stat">
            <span>Current phase</span>
            <strong>
              {currentPhase !== null
                ? `${currentPhase.id}. ${currentPhase.title}`
                : 'Roadmap complete'}
            </strong>
          </div>
          <div className="learning-summary__stat">
            <span>Core path</span>
            <strong>
              {coreProgress.percent}% ({coreProgress.completed}/
              {coreProgress.total})
            </strong>
          </div>
          <div className="learning-summary__stat">
            <span>Next recommended</span>
            <strong>
              {nextTopic !== null ? nextTopic.name : 'Core path complete'}
            </strong>
          </div>
          <div className="learning-summary__stat">
            <span>Actively learning</span>
            <strong>
              {statusCounts.learning + statusCounts.practicing} items
            </strong>
          </div>
        </div>
      </section>

      <div className="roadmap-toolbar">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search topics, descriptions and notes…"
          label="Search learning topics"
        />
        <select
          className="toolbar-select"
          aria-label="Filter by learning status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as LearningStatus | 'all')
          }
        >
          <option value="all">All statuses</option>
          {LEARNING_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          className="toolbar-select"
          aria-label="Filter by curriculum track"
          value={trackFilter}
          onChange={(event) =>
            setTrackFilter(event.target.value as LearningTrack | 'all')
          }
        >
          <option value="all">Core, advanced and optional</option>
          {TRACK_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {isFiltering && phasesToRender.length === 0 ? (
        <EmptyState
          icon={<Search size={22} />}
          title="No matching topics"
          message="Try a different search term, learning status or curriculum track."
          action={<Button onClick={clearFilters}>Clear filters</Button>}
        />
      ) : (
        <div className="phase-list">
          {phasesToRender.map((phase) => {
            const phaseTopics = isFiltering
              ? visibleTopics.filter((topic) => topic.phaseId === phase.id)
              : getTopicsForPhase(topics, phase.id);

            return (
              <PhaseSection
                key={phase.id}
                phase={phase}
                topics={phaseTopics}
                progress={getPhaseProgress(topics, phase.id)}
                collapsed={collapsedPhases.includes(phase.id)}
                onToggleCollapse={() => togglePhase(phase.id)}
                onAddTopic={openAddTopic}
                onEditTopic={openEditTopic}
                onDeleteTopic={setDeletingTopic}
                onStatusChange={handleStatusChange}
              />
            );
          })}
        </div>
      )}

      <TopicFormModal
        isOpen={formOpen}
        onClose={closeForm}
        topic={editingTopic}
        defaultPhaseId={defaultPhaseId}
      />

      <ConfirmDialog
        isOpen={deletingTopic !== null}
        title="Remove learning topic?"
        message={
          deletingTopic === null
            ? ''
            : `"${deletingTopic.name}" will be removed from your roadmap. This cannot be undone.`
        }
        confirmLabel="Remove topic"
        onConfirm={confirmDelete}
        onCancel={() => setDeletingTopic(null)}
      />
    </div>
  );
}
