import type { ReactNode } from 'react';

interface PanelProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A simple bordered card with a heading, used across dashboard pages. */
export function Panel({
  title,
  subtitle,
  action,
  children,
  className = '',
}: PanelProps) {
  return (
    <section className={`panel ${className}`.trim()}>
      <div className="panel__header">
        <div>
          <h2 className="panel__title">{title}</h2>
          {subtitle !== undefined && (
            <p className="panel__subtitle">{subtitle}</p>
          )}
        </div>
        {action !== undefined && action}
      </div>
      {children}
    </section>
  );
}
