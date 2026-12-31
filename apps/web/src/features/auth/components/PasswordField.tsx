import { useId, useState, type InputHTMLAttributes } from 'react';
import {
  FieldShell,
  fieldInputBaseClassName,
  fieldInvalidClassName,
  getFieldDescribedBy,
} from './FieldShell';

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> {
  error?: string;
  hint?: string;
  label: string;
}

const inputClassName = `${fieldInputBaseClassName} py-2.5 pl-3.5 pr-16`;

export function PasswordField({
  error,
  hint,
  label,
  ...inputProps
}: PasswordFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input
          {...inputProps}
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={error !== undefined ? true : undefined}
          aria-describedby={getFieldDescribedBy(id, error, hint)}
          className={`${inputClassName} ${
            error !== undefined ? fieldInvalidClassName : ''
          }`}
        />
        <button
          type="button"
          onClick={() => {
            setVisible((current) => !current);
          }}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
    </FieldShell>
  );
}
