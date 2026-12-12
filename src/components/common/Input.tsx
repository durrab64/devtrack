import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import { FormField, getDescribedBy } from './FormField';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function Input({
  label,
  error,
  hint,
  id: providedId,
  className = '',
  ...rest
}: InputProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <input
        id={id}
        className={`input ${className}`.trim()}
        aria-invalid={error !== undefined ? true : undefined}
        aria-describedby={getDescribedBy(id, error, hint)}
        {...rest}
      />
    </FormField>
  );
}
