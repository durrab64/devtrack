import { useId } from 'react';
import type { SelectHTMLAttributes } from 'react';
import { FormField, getDescribedBy } from './FormField';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  error?: string;
  hint?: string;
  placeholder?: string;
}

export function Select({
  label,
  options,
  error,
  hint,
  placeholder,
  id: providedId,
  className = '',
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <select
        id={id}
        className={`input select ${className}`.trim()}
        aria-invalid={error !== undefined ? true : undefined}
        aria-describedby={getDescribedBy(id, error, hint)}
        {...rest}
      >
        {placeholder !== undefined && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  );
}
