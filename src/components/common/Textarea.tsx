import { useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { FormField, getDescribedBy } from './FormField';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function Textarea({
  label,
  error,
  hint,
  id: providedId,
  className = '',
  rows = 3,
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <textarea
        id={id}
        rows={rows}
        className={`input textarea ${className}`.trim()}
        aria-invalid={error !== undefined ? true : undefined}
        aria-describedby={getDescribedBy(id, error, hint)}
        {...rest}
      />
    </FormField>
  );
}
