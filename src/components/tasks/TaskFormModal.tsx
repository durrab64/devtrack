import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import type {
  Priority,
  Task,
  TaskCategory,
  TaskInput,
  TaskStatus,
} from '../../types';
import {
  CATEGORY_OPTIONS,
  PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from '../../utils/constants';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Modal } from '../common/Modal';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Pass a task to edit it; omit or pass null to create a new one. */
  task?: Task | null;
  /** Pre-filled due date for the Today page. */
  defaultDueDate?: string | null;
  /** Pre-selected project, used on a project detail page. */
  defaultProjectId?: string | null;
}

/**
 * The modal mounts its form only while open. That means every opening starts
 * with fresh form state, without needing a "reset" effect.
 */
export function TaskFormModal({
  isOpen,
  onClose,
  task = null,
  defaultDueDate = null,
  defaultProjectId = null,
}: TaskFormModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <TaskFormContent
      key={task?.id ?? 'new'}
      onClose={onClose}
      task={task}
      defaultDueDate={defaultDueDate}
      defaultProjectId={defaultProjectId}
    />
  );
}

interface TaskFormContentProps {
  onClose: () => void;
  task: Task | null;
  defaultDueDate: string | null;
  defaultProjectId: string | null;
}

function TaskFormContent({
  onClose,
  task,
  defaultDueDate,
  defaultProjectId,
}: TaskFormContentProps) {
  const { addTask, updateTask, projects, preferences } = useApp();
  const { showToast } = useToast();

  const initialProject = task?.projectId ?? defaultProjectId ?? '';
  const projectExists = projects.some(
    (project) => project.id === initialProject,
  );

  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [priority, setPriority] = useState<Priority>(
    task?.priority ?? preferences.defaultTaskPriority,
  );
  const [category, setCategory] = useState<TaskCategory>(
    task?.category ?? preferences.defaultTaskCategory,
  );
  const [status, setStatus] = useState<TaskStatus>(
    task?.status ?? 'not-started',
  );
  const [dueDate, setDueDate] = useState(
    task?.dueDate ?? defaultDueDate ?? '',
  );
  const [dueTime, setDueTime] = useState(task?.dueTime ?? '');
  const [tags, setTags] = useState(task?.tags.join(', ') ?? '');
  const [projectId, setProjectId] = useState(
    projectExists ? initialProject : '',
  );

  const [titleError, setTitleError] = useState<string | undefined>(undefined);
  const [timeError, setTimeError] = useState<string | undefined>(undefined);

  const isEditing = task !== null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let hasError = false;

    if (title.trim() === '') {
      setTitleError('A task needs a title.');
      hasError = true;
    } else {
      setTitleError(undefined);
    }

    if (dueTime !== '' && dueDate === '') {
      setTimeError('Choose a due date before adding a time.');
      hasError = true;
    } else {
      setTimeError(undefined);
    }

    if (hasError) {
      return;
    }

    const input: TaskInput = {
      title,
      description,
      category,
      priority,
      status,
      dueDate: dueDate === '' ? null : dueDate,
      dueTime: dueTime === '' ? null : dueTime,
      tags: tags
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag !== ''),
      projectId: projectId === '' ? null : projectId,
      learningTask: task?.learningTask ?? null,
    };

    if (task !== null) {
      updateTask(task.id, input);
      showToast('Task updated.');
    } else {
      addTask(input);
      showToast('Task created.');
    }

    onClose();
  }

  const projectOptions = [
    { value: '', label: 'No project' },
    ...projects.map((project) => ({
      value: project.id,
      label: project.title,
    })),
  ];

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEditing ? 'Edit task' : 'New task'}
      description={
        isEditing
          ? 'Update the details or change the task status.'
          : 'Add something you need to get done.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="task-form"
            variant="primary"
            icon={<Check size={16} />}
          >
            {isEditing ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      <form
        id="task-form"
        className="form"
        onSubmit={handleSubmit}
        noValidate
      >
        <Input
          label="Title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Build the task filter bar"
          error={titleError}
          maxLength={120}
          required
        />

        <Textarea
          label="Description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Add any useful context…"
          rows={3}
        />

        {task?.learningTask !== null && task?.learningTask !== undefined && (
          <div className="form-note">
            <p>
              <strong>Linked learning task.</strong> This task belongs to{' '}
              <Link to={`/roadmap/${task.learningTask.topicId}`}>
                {task.learningTask.topicName}
              </Link>{' '}
              → {task.learningTask.moduleTitle} →{' '}
              {task.learningTask.subtopicTitle}. Changing its status updates the
              matching plan step.
            </p>
          </div>
        )}

        <div className="form-grid">
          <Select
            label="Priority"
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as Priority)
            }
            options={PRIORITY_OPTIONS}
          />
          <Select
            label="Category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as TaskCategory)
            }
            options={CATEGORY_OPTIONS}
          />
          <Select
            label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value as TaskStatus)}
            options={TASK_STATUS_OPTIONS}
          />
          <Select
            label="Project"
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
            options={projectOptions}
          />
          <Input
            label="Due date"
            type="date"
            value={dueDate}
            onChange={(event) => {
              setDueDate(event.target.value);
              if (event.target.value === '') {
                setDueTime('');
              }
            }}
          />
          <Input
            label="Due time"
            type="time"
            value={dueTime}
            onChange={(event) => setDueTime(event.target.value)}
            disabled={dueDate === ''}
            hint={dueDate === '' ? 'Pick a due date first.' : undefined}
            error={timeError}
          />
        </div>

        <Input
          label="Tags"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="react, hooks, practice"
          hint="Separate tags with commas."
        />
      </form>
    </Modal>
  );
}
