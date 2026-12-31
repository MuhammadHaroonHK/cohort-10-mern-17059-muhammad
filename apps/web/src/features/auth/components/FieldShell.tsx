import type { ReactNode } from 'react';

interface FieldShellProps {
  children: ReactNode;
  error?: string;
  hint?: string;
  id: string;
  label: string;
}

export const fieldInputBaseClassName =
  'block w-full rounded-lg border border-slate-300 bg-white text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';

export const fieldInvalidClassName =
  'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20';

export function getFieldDescribedBy(
  id: string,
  error: string | undefined,
  hint: string | undefined,
): string | undefined {
  return (
    [
      error !== undefined ? `${id}-error` : undefined,
      hint !== undefined && error === undefined ? `${id}-hint` : undefined,
    ]
      .filter((value): value is string => value !== undefined)
      .join(' ') || undefined
  );
}

export function FieldShell({ children, error, hint, id, label }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      {children}
      {hint !== undefined && error === undefined && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-slate-500">
          {hint}
        </p>
      )}
      {error !== undefined && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
