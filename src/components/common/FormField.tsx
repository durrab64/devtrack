import type { ReactNode } from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

/** Shared label + hint + error layout for every form control. */
export function FormField({
  id,
  label,
  hint,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className={`form-field${error ? ' form-field--error' : ''}`}>
      <label className="form-field__label" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint !== undefined && error === undefined && (
        <p className="form-field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error !== undefined && (
        <p className="form-field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

/** The aria-describedby value for a control inside a FormField. */
export function getDescribedBy(
  id: string,
  error?: string,
  hint?: string,
): string | undefined {
  if (error !== undefined) {
    return `${id}-error`;
  }
  if (hint !== undefined) {
    return `${id}-hint`;
  }
  return undefined;
}
