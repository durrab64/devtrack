import { useState } from 'react';
import { Gauge, Plus } from 'lucide-react';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { AddSkillModal } from '../components/skills/AddSkillModal';
import { SkillCard } from '../components/skills/SkillCard';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { Skill, SkillLevel } from '../types';
import { getSkillLevelLabel } from '../utils/constants';

export function SkillsPage() {
  useDocumentTitle('Skills Tracker');

  const { skills, updateSkillLevel, deleteSkill } = useApp();
  const { showToast } = useToast();

  const [addOpen, setAddOpen] = useState(false);
  const [deletingSkill, setDeletingSkill] = useState<Skill | null>(null);

  const averageLevel =
    skills.length === 0
      ? 0
      : skills.reduce((sum, skill) => sum + skill.level, 0) / skills.length;
  const proficientCount = skills.filter(
    (skill) => skill.level === 5,
  ).length;

  function handleLevelChange(skill: Skill, level: SkillLevel) {
    updateSkillLevel(skill.id, level);
    showToast(
      `${skill.name}: ${getSkillLevelLabel(level)}.`,
      'info',
    );
  }

  function confirmDelete() {
    if (deletingSkill === null) {
      return;
    }
    deleteSkill(deletingSkill.id);
    showToast('Skill removed.');
    setDeletingSkill(null);
  }

  return (
    <div className="page">
      <PageHeader
        title="Skills Tracker"
        description="Honest, self-assessed proficiency. Learning a topic does not automatically change these levels."
        actions={
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => setAddOpen(true)}
          >
            Add skill
          </Button>
        }
      />

      <div className="skills-summary">
        <div className="skills-summary__item">
          <span>Skills tracked</span>
          <strong>{skills.length}</strong>
        </div>
        <div className="skills-summary__item">
          <span>Average level</span>
          <strong>{averageLevel.toFixed(1)} / 5</strong>
        </div>
        <div className="skills-summary__item">
          <span>Proficient</span>
          <strong>{proficientCount}</strong>
        </div>
      </div>

      <div className="info-banner">
        <Gauge size={18} aria-hidden="true" />
        <p>
          Rate yourself honestly. A skill only counts as Proficient when you
          can use it independently in a real project.
        </p>
      </div>

      {skills.length > 0 ? (
        <div className="skill-grid">
          {skills.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              onLevelChange={handleLevelChange}
              onDelete={setDeletingSkill}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Gauge size={22} />}
          title="No skills tracked"
          message="Add the technologies you are learning and rate your current level."
          action={
            <Button
              variant="primary"
              icon={<Plus size={16} />}
              onClick={() => setAddOpen(true)}
            >
              Add a skill
            </Button>
          }
        />
      )}

      <AddSkillModal isOpen={addOpen} onClose={() => setAddOpen(false)} />

      <ConfirmDialog
        isOpen={deletingSkill !== null}
        title="Remove skill?"
        message={
          deletingSkill === null
            ? ''
            : `"${deletingSkill.name}" and its self-assessed level will be removed.`
        }
        confirmLabel="Remove skill"
        onConfirm={confirmDelete}
        onCancel={() => setDeletingSkill(null)}
      />
    </div>
  );
}
