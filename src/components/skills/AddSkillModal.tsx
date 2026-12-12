import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Modal } from '../common/Modal';

interface AddSkillModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddSkillModal({ isOpen, onClose }: AddSkillModalProps) {
  if (!isOpen) {
    return null;
  }

  return <AddSkillContent onClose={onClose} />;
}

function AddSkillContent({ onClose }: { onClose: () => void }) {
  const { addSkill } = useApp();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (name.trim() === '') {
      setError('Enter a skill name.');
      return;
    }

    const created = addSkill(name);
    if (created === null) {
      setError('That skill already exists.');
      return;
    }

    showToast(`"${created.name}" added at Beginner level.`);
    onClose();
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Add a skill"
      description="New skills always start at Beginner. Set the level manually afterwards."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="skill-form"
            variant="primary"
            icon={<Check size={16} />}
          >
            Add skill
          </Button>
        </>
      }
    >
      <form id="skill-form" className="form" onSubmit={handleSubmit} noValidate>
        <Input
          label="Skill name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. GraphQL"
          error={error}
          maxLength={60}
          required
        />
      </form>
    </Modal>
  );
}
