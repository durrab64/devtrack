import { Trash2 } from 'lucide-react';
import type { Skill, SkillLevel } from '../../types';
import {
  SKILL_LEVELS,
  getSkillLevelLabel,
} from '../../utils/constants';
import { getRelativeDayLabel } from '../../utils/date';
import { IconButton } from '../common/Button';
import { ProgressBar } from '../common/ProgressBar';

interface SkillCardProps {
  skill: Skill;
  onLevelChange: (skill: Skill, level: SkillLevel) => void;
  onDelete: (skill: Skill) => void;
}

export function SkillCard({
  skill,
  onLevelChange,
  onDelete,
}: SkillCardProps) {
  return (
    <article className="skill-card">
      <div className="skill-card__top">
        <div>
          <h3 className="skill-card__name">{skill.name}</h3>
          <p className="skill-card__level-label">
            Level {skill.level} · {getSkillLevelLabel(skill.level)}
          </p>
        </div>
        <IconButton
          label={`Delete ${skill.name}`}
          size="sm"
          variant="danger"
          onClick={() => onDelete(skill)}
        >
          <Trash2 size={14} />
        </IconButton>
      </div>

      <ProgressBar
        value={skill.level * 20}
        tone="teal"
        size="sm"
        label={`${skill.name} proficiency`}
      />

      <div
        className="skill-levels"
        role="group"
        aria-label={`Set proficiency for ${skill.name}`}
      >
        {SKILL_LEVELS.map((option) => {
          const filled = option.level <= skill.level;
          return (
            <button
              key={option.level}
              type="button"
              className={`skill-level${filled ? ' is-filled' : ''}${
                option.level === skill.level ? ' is-current' : ''
              }`}
              onClick={() => onLevelChange(skill, option.level)}
              aria-pressed={option.level === skill.level}
              aria-label={`Set ${skill.name} to ${option.label}`}
              title={option.label}
            >
              {option.level}
            </button>
          );
        })}
      </div>

      <p className="skill-card__updated">
        Updated {getRelativeDayLabel(skill.updatedAt)}
      </p>
    </article>
  );
}
