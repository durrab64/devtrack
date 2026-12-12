import type { ChartPoint } from '../../utils/analytics';

interface BarChartProps {
  data: ChartPoint[];
  /** Describes the whole chart for screen readers. */
  ariaLabel: string;
  tone?: 'accent' | 'teal';
  emptyMessage?: string;
}

/** A lightweight CSS bar chart. No chart library is needed for this data. */
export function BarChart({
  data,
  ariaLabel,
  tone = 'accent',
  emptyMessage = 'No completed items in this period yet.',
}: BarChartProps) {
  const total = data.reduce((sum, point) => sum + point.value, 0);

  if (data.length === 0 || total === 0) {
    return <div className="chart-empty">{emptyMessage}</div>;
  }

  const max = Math.max(...data.map((point) => point.value), 1);

  return (
    <div className="bar-chart" role="list" aria-label={ariaLabel}>
      {data.map((point) => (
        <div
          className="bar-chart__item"
          key={point.label}
          role="listitem"
          aria-label={`${point.label}: ${point.value} completed`}
        >
          <div className="bar-chart__visual" aria-hidden="true">
            <span className="bar-chart__value">{point.value}</span>
            <div className="bar-chart__track">
              <div
                className={`bar-chart__bar bar-chart__bar--${tone}`}
                data-active={point.value > 0}
                style={{ height: `${(point.value / max) * 100}%` }}
              />
            </div>
            <span className="bar-chart__label">{point.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
