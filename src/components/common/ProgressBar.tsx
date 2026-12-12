export type ProgressTone =
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'teal';

interface ProgressBarProps {
  value: number;
  tone?: ProgressTone;
  size?: 'sm' | 'md';
  label: string;
}

export function ProgressBar({
  value,
  tone = 'accent',
  size = 'md',
  label,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));

  return (
    <div
      className={`progress progress--${tone} progress--${size}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="progress__fill" style={{ width: `${clamped}%` }} />
    </div>
  );
}
