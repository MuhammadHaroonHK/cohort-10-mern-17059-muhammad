import { useId, type InputHTMLAttributes } from 'react';
import {
  FieldShell,
  fieldInputBaseClassName,
  fieldInvalidClassName,
  getFieldDescribedBy,
} from './FieldShell';

interface FormFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  error?: string;
  hint?: string;
  label: string;
}

const inputClassName = `${fieldInputBaseClassName} mt-1.5 px-3.5 py-2.5`;

export function FormField({
  className,
  error,
  hint,
  label,
  ...inputProps
}: FormFieldProps) {
  const id = useId();

  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <input
        {...inputProps}
        id={id}
        aria-invalid={error !== undefined ? true : undefined}
        aria-describedby={getFieldDescribedBy(id, error, hint)}
        className={`${inputClassName} ${
          error !== undefined ? fieldInvalidClassName : ''
        } ${className ?? ''}`}
      />
    </FieldShell>
  );
}
