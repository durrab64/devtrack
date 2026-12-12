import { useState } from 'react';
import type { FormEvent } from 'react';
import { addDays, format } from 'date-fns';
import { Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import type { Project, ProjectInput, ProjectStatus } from '../../types';
import { PROJECT_STATUS_OPTIONS } from '../../utils/constants';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Modal } from '../common/Modal';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';

interface ProjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  project?: Project | null;
}

export function ProjectFormModal({
  isOpen,
  onClose,
  project = null,
}: ProjectFormModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <ProjectFormContent
      key={project?.id ?? 'new'}
      onClose={onClose}
      project={project}
    />
  );
}

interface ProjectFormContentProps {
  onClose: () => void;
  project: Project | null;
}

function ProjectFormContent({ onClose, project }: ProjectFormContentProps) {
  const { addProject, updateProject } = useApp();
  const { showToast } = useToast();

  const today = format(new Date(), 'yyyy-MM-dd');
  const defaultTarget = format(addDays(new Date(), 30), 'yyyy-MM-dd');

  const [title, setTitle] = useState(project?.title ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [startDate, setStartDate] = useState(project?.startDate ?? today);
  const [targetDate, setTargetDate] = useState(
    project?.targetDate ?? defaultTarget,
  );
  const [status, setStatus] = useState<ProjectStatus>(
    project?.status ?? 'planning',
  );

  const [titleError, setTitleError] = useState<string | undefined>(undefined);
  const [startError, setStartError] = useState<string | undefined>(undefined);
  const [targetError, setTargetError] = useState<string | undefined>(
    undefined,
  );

  const isEditing = project !== null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let hasError = false;

    if (title.trim() === '') {
      setTitleError('A project needs a title.');
      hasError = true;
    } else {
      setTitleError(undefined);
    }

    if (startDate === '') {
      setStartError('Choose a start date.');
      hasError = true;
    } else {
      setStartError(undefined);
    }

    if (targetDate === '') {
      setTargetError('Choose a target date.');
      hasError = true;
    } else if (startDate !== '' && targetDate < startDate) {
      setTargetError('The target date must be on or after the start date.');
      hasError = true;
    } else {
      setTargetError(undefined);
    }

    if (hasError) {
      return;
    }

    const input: ProjectInput = {
      title,
      description,
      startDate,
      targetDate,
      status,
    };

    if (project !== null) {
      updateProject(project.id, input);
      showToast('Project updated.');
    } else {
      addProject(input);
      showToast('Project created.');
    }

    onClose();
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEditing ? 'Edit project' : 'New project'}
      description="Projects group related tasks and track their own progress."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="project-form"
            variant="primary"
            icon={<Check size={16} />}
          >
            {isEditing ? 'Save changes' : 'Create project'}
          </Button>
        </>
      }
    >
      <form
        id="project-form"
        className="form"
        onSubmit={handleSubmit}
        noValidate
      >
        <Input
          label="Project title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. DevTrack"
          error={titleError}
          maxLength={100}
          required
        />

        <Textarea
          label="Description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What is this project for?"
          rows={3}
        />

        <div className="form-grid">
          <Input
            label="Start date"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            error={startError}
            required
          />
          <Input
            label="Target date"
            type="date"
            value={targetDate}
            onChange={(event) => setTargetDate(event.target.value)}
            error={targetError}
            required
          />
          <Select
            label="Status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ProjectStatus)
            }
            options={PROJECT_STATUS_OPTIONS}
          />
        </div>
      </form>
    </Modal>
  );
}
