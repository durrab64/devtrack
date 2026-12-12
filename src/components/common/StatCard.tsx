import type { ReactNode } from 'react';

type StatTone = 'accent' | 'success' | 'warning' | 'danger' | 'neutral';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone?: StatTone;
  helper?: string;
}

export function StatCard({
  label,
  value,
  icon,
  tone = 'accent',
  helper,
}: StatCardProps) {
  return (
    <div className="stat-card">
      <div className={`stat-card__icon stat-card__icon--${tone}`} aria-hidden="true">
        {icon}
      </div>
      <div className="stat-card__content">
        <p className="stat-card__value">{value}</p>
        <p className="stat-card__label">{label}</p>
        {helper !== undefined && <p className="stat-card__helper">{helper}</p>}
      </div>
    </div>
  );
}
