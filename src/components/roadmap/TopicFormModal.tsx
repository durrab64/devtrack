import { useState } from 'react';
import type { FormEvent } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Check, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { LEARNING_PHASES } from '../../services/seedData';
import type {
  Difficulty,
  LearningResource,
  LearningStatus,
  LearningTopic,
  LearningTopicInput,
  LearningTopicType,
  LearningTrack,
  Priority,
} from '../../types';
import {
  DIFFICULTY_OPTIONS,
  LEARNING_STATUS_OPTIONS,
  PRIORITY_OPTIONS,
  TOPIC_TYPE_OPTIONS,
  TRACK_OPTIONS,
} from '../../utils/constants';
import { getTodayString } from '../../utils/date';
import { isSafeHttpUrl, normalizeHttpUrl } from '../../utils/url';
import { Button, IconButton } from '../common/Button';
import { Input } from '../common/Input';
import { Modal } from '../common/Modal';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';

interface TopicFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  topic?: LearningTopic | null;
  defaultPhaseId?: number;
}

export function TopicFormModal({
  isOpen,
  onClose,
  topic = null,
  defaultPhaseId = 1,
}: TopicFormModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <TopicFormContent
      key={topic?.id ?? `new-${defaultPhaseId}`}
      onClose={onClose}
      topic={topic}
      defaultPhaseId={defaultPhaseId}
    />
  );
}

interface TopicFormContentProps {
  onClose: () => void;
  topic: LearningTopic | null;
  defaultPhaseId: number;
}

const PHASE_OPTIONS = LEARNING_PHASES.map((phase) => ({
  value: String(phase.id),
  label: `${phase.id}. ${phase.title}`,
}));

function TopicFormContent({
  onClose,
  topic,
  defaultPhaseId,
}: TopicFormContentProps) {
  const { addTopic, updateTopic } = useApp();
  const { showToast } = useToast();

  const phaseExists = LEARNING_PHASES.some(
    (phase) => phase.id === defaultPhaseId,
  );

  const [name, setName] = useState(topic?.name ?? '');
  const [phaseId, setPhaseId] = useState<number>(
    topic?.phaseId ?? (phaseExists ? defaultPhaseId : 1),
  );
  const [description, setDescription] = useState(topic?.description ?? '');
  const [difficulty, setDifficulty] = useState<Difficulty>(
    topic?.difficulty ?? 'beginner',
  );
  const [priority, setPriority] = useState<Priority>(
    topic?.priority ?? 'medium',
  );
  const [track, setTrack] = useState<LearningTrack>(topic?.track ?? 'core');
  const [type, setType] = useState<LearningTopicType>(
    topic?.type ?? 'learning',
  );
  const [status, setStatus] = useState<LearningStatus>(
    topic?.status ?? 'not-started',
  );
  const [prerequisites, setPrerequisites] = useState(
    (topic?.prerequisites ?? []).join(', '),
  );
  const [exercise, setExercise] = useState(topic?.exercise ?? '');
  const [completionCriteria, setCompletionCriteria] = useState(
    topic?.completionCriteria ?? '',
  );
  const [estimatedHours, setEstimatedHours] = useState(
    topic?.estimatedHours !== null && topic?.estimatedHours !== undefined
      ? String(topic.estimatedHours)
      : '',
  );
  const [startDate, setStartDate] = useState(topic?.startDate ?? '');
  const [completedAt, setCompletedAt] = useState(topic?.completedAt ?? '');
  const [notes, setNotes] = useState(topic?.notes ?? '');
  const [resources, setResources] = useState<LearningResource[]>(
    topic?.resources ?? [],
  );

  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [dateError, setDateError] = useState<string | undefined>(undefined);
  const [hoursError, setHoursError] = useState<string | undefined>(undefined);
  const [resourceError, setResourceError] = useState<string | undefined>(
    undefined,
  );

  const isEditing = topic !== null;

  function addResource() {
    setResources((current) => [
      ...current,
      { id: uuidv4(), title: '', url: '' },
    ]);
  }

  function updateResource(
    id: string,
    field: 'title' | 'url',
    value: string,
  ) {
    setResources((current) =>
      current.map((resource) =>
        resource.id === id ? { ...resource, [field]: value } : resource,
      ),
    );
  }

  function removeResource(id: string) {
    setResources((current) =>
      current.filter((resource) => resource.id !== id),
    );
  }

  function handleStatusChange(nextStatus: LearningStatus) {
    setStatus(nextStatus);
    if (nextStatus === 'completed' && completedAt === '') {
      setCompletedAt(getTodayString());
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let hasError = false;

    if (name.trim() === '') {
      setNameError('A topic needs a name.');
      hasError = true;
    } else {
      setNameError(undefined);
    }

    if (
      status === 'completed' &&
      completedAt !== '' &&
      startDate !== '' &&
      completedAt < startDate
    ) {
      setDateError('The completion date cannot be before the start date.');
      hasError = true;
    } else {
      setDateError(undefined);
    }

    const numericHours =
      estimatedHours.trim() === '' ? null : Number(estimatedHours);
    if (
      numericHours !== null &&
      (!Number.isFinite(numericHours) || numericHours < 0)
    ) {
      setHoursError('Enter a positive number of hours, or leave it empty.');
      hasError = true;
    } else {
      setHoursError(undefined);
    }

    if (hasError) {
      return;
    }

    const filledResources = resources.filter(
      (resource) => resource.url.trim() !== '',
    );
    const normalizedResources = filledResources.map((resource) => {
      const url = normalizeHttpUrl(resource.url);
      return {
        id: resource.id,
        title: resource.title.trim() === '' ? url : resource.title.trim(),
        url,
      };
    });

    if (normalizedResources.some((resource) => !isSafeHttpUrl(resource.url))) {
      setResourceError('Resource links must be valid http:// or https:// URLs.');
      return;
    }
    setResourceError(undefined);

    const input: LearningTopicInput = {
      key: topic?.key ?? '',
      phaseId,
      name,
      description,
      difficulty,
      priority,
      track,
      type,
      prerequisites: [
        ...new Set(
          prerequisites
            .split(',')
            .map((item) => item.trim())
            .filter((item) => item !== ''),
        ),
      ],
      exercise: exercise.trim(),
      completionCriteria: completionCriteria.trim(),
      estimatedHours:
        numericHours === null ? null : Math.round(numericHours),
      status,
      startDate: startDate === '' ? null : startDate,
      completedAt: completedAt === '' ? null : completedAt,
      notes,
      resources: normalizedResources,
      learningPlan: topic?.learningPlan ?? null,
    };

    if (topic !== null) {
      updateTopic(topic.id, input);
      showToast(
        status === 'completed'
          ? 'Topic marked as completed.'
          : 'Topic updated.',
      );
    } else {
      addTopic(input);
      showToast('Topic added to the roadmap.');
    }

    onClose();
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEditing ? 'Edit learning topic' : 'Add learning topic'}
      description="Progress is always manual — nothing is marked complete for you."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="topic-form"
            variant="primary"
            icon={<Check size={16} />}
          >
            {isEditing ? 'Save changes' : 'Add topic'}
          </Button>
        </>
      }
    >
      <form
        id="topic-form"
        className="form"
        onSubmit={handleSubmit}
        noValidate
      >
        <Input
          label="Topic name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. React performance"
          error={nameError}
          maxLength={120}
          required
        />

        <div className="form-grid">
          <Select
            label="Phase"
            value={String(phaseId)}
            onChange={(event) => setPhaseId(Number(event.target.value))}
            options={PHASE_OPTIONS}
          />
          <Select
            label="Curriculum track"
            value={track}
            onChange={(event) =>
              setTrack(event.target.value as LearningTrack)
            }
            options={TRACK_OPTIONS}
          />
          <Select
            label="Item type"
            value={type}
            onChange={(event) =>
              setType(event.target.value as LearningTopicType)
            }
            options={TOPIC_TYPE_OPTIONS}
          />
          <Select
            label="Difficulty"
            value={difficulty}
            onChange={(event) =>
              setDifficulty(event.target.value as Difficulty)
            }
            options={DIFFICULTY_OPTIONS}
          />
          <Select
            label="Status"
            value={status}
            onChange={(event) =>
              handleStatusChange(event.target.value as LearningStatus)
            }
            options={LEARNING_STATUS_OPTIONS}
          />
          <Select
            label="Priority"
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as Priority)
            }
            options={PRIORITY_OPTIONS}
          />
          <Input
            label="Estimated hours"
            type="number"
            min="0"
            step="1"
            value={estimatedHours}
            onChange={(event) => setEstimatedHours(event.target.value)}
            hint="An estimate, not a deadline."
            error={hoursError}
          />
          <Input
            label="Start date"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            hint="Set automatically when you start a topic."
          />
          <Input
            label="Completion date"
            type="date"
            value={completedAt}
            onChange={(event) => setCompletedAt(event.target.value)}
            disabled={status !== 'completed'}
            hint={
              status === 'completed'
                ? undefined
                : 'Available once the topic is completed.'
            }
            error={dateError}
          />
        </div>

        <Textarea
          label="Description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={2}
        />

        <Textarea
          label="Prerequisites"
          value={prerequisites}
          onChange={(event) => setPrerequisites(event.target.value)}
          placeholder="Comma-separated curriculum keys or your own labels"
          rows={2}
          hint="Used to show what should be studied first. Optional."
        />

        <Textarea
          label="Practical exercise"
          value={exercise}
          onChange={(event) => setExercise(event.target.value)}
          placeholder="What should be built or practised for this item?"
          rows={3}
        />

        <Textarea
          label="Completion criteria"
          value={completionCriteria}
          onChange={(event) => setCompletionCriteria(event.target.value)}
          placeholder="How will you know this is genuinely complete?"
          rows={3}
        />

        <Textarea
          label="Personal notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Key ideas, questions, or what to revisit…"
          rows={4}
        />

        <div className="resources-editor">
          <div className="resources-editor__header">
            <p className="resources-editor__title">Learning resources</p>
            <Button
              size="sm"
              icon={<Plus size={14} />}
              onClick={addResource}
            >
              Add resource
            </Button>
          </div>

          {resources.length === 0 && (
            <p className="resources-editor__empty">
              Optional. Add links to courses, articles or documentation.
            </p>
          )}

          {resources.map((resource, index) => (
            <div className="resource-row" key={resource.id}>
              <Input
                label={`Resource ${index + 1} title`}
                value={resource.title}
                onChange={(event) =>
                  updateResource(resource.id, 'title', event.target.value)
                }
                placeholder="MDN documentation"
              />
              <Input
                label={`Resource ${index + 1} URL`}
                type="url"
                value={resource.url}
                onChange={(event) =>
                  updateResource(resource.id, 'url', event.target.value)
                }
                placeholder="https://developer.mozilla.org"
              />
              <IconButton
                label={`Remove resource ${index + 1}`}
                variant="danger"
                onClick={() => removeResource(resource.id)}
              >
                <Trash2 size={16} />
              </IconButton>
            </div>
          ))}

          {resourceError !== undefined && (
            <p className="form-field__error" role="alert">
              {resourceError}
            </p>
          )}
        </div>
      </form>
    </Modal>
  );
}
