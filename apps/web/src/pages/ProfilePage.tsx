import { useEffect, useId, useState, type FormEvent } from 'react';
import { Mail, Unplug, User } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '../components/AppShell';
import { useAuth } from '../features/auth/context/AuthContext';
import type { PublicUser } from '../features/auth/types';
import { getAuthErrorMessage, getFieldErrors } from '../features/auth/utils/form-errors';
import { validateName, type FieldErrors } from '../features/auth/validation';

type ProfileLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; user: PublicUser };

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function ProfilePage() {
  const { refreshProfile, updateProfile } = useAuth();
  const nameId = useId();
  const emailId = useId();
  const [loadState, setLoadState] = useState<ProfileLoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [name, setName] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<'name'>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoadState({ status: 'loading' });
    setFormError(null);

    void refreshProfile(controller.signal)
      .then((user) => {
        if (controller.signal.aborted) {
          return;
        }

        setLoadState({ status: 'ready', user });
        setName(user.name);
        setFieldErrors({});
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setLoadState({
          status: 'error',
          message: getAuthErrorMessage(error),
        });
      });

    return () => {
      controller.abort();
    };
  }, [attempt, refreshProfile]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    const nameError = validateName(name);
    setFormError(null);

    if (nameError !== undefined) {
      setFieldErrors({ name: nameError });
      return;
    }

    setFieldErrors({});
    setSaving(true);

    try {
      const updated = await updateProfile({ name: name.trim() });
      setLoadState({ status: 'ready', user: updated });
      setName(updated.name);
      toast.success('Profile updated.');
    } catch (error) {
      const errors = getFieldErrors(error, ['name'] as const);

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
      } else {
        setFormError(getAuthErrorMessage(error));
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell title="Your profile">
      {loadState.status === 'loading' && (
        <section
          role="status"
          aria-label="Loading profile"
          className="profile-form"
        >
          <p className="profile-form__member">Loading profile…</p>
          <div className="profile-skeleton" aria-hidden="true">
            <div className="note-skeleton__bar note-skeleton__bar--long" />
            <div className="note-skeleton__bar note-skeleton__bar--long" />
            <div className="note-skeleton__bar note-skeleton__bar--short" />
          </div>
        </section>
      )}

      {loadState.status === 'error' && (
        <section className="note-state note-state--compact">
          <div role="alert" className="note-state__content">
            <Unplug aria-hidden="true" className="note-state__icon" />
            <h2 className="note-state__title">Profile could not load</h2>
            <p className="note-state__text">{loadState.message}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAttempt((current) => current + 1);
            }}
            className="app-btn app-btn--primary note-state__action"
          >
            Try again
          </button>
        </section>
      )}

      {loadState.status === 'ready' && (
        <form onSubmit={handleSubmit} noValidate className="profile-form">
          {formError !== null && (
            <div role="alert" className="app-alert app-alert--error">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor={nameId} className="app-field-label">
              Name
            </label>
            <div className="app-input-wrap">
              <span className="app-input-wrap__icon">
                <User aria-hidden="true" />
              </span>
              <input
                id={nameId}
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Ada Lovelace"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setFormError(null);
                  setFieldErrors((current) => {
                    if (current.name === undefined) {
                      return current;
                    }

                    const next = { ...current };
                    delete next.name;
                    return next;
                  });
                }}
                aria-invalid={fieldErrors.name !== undefined ? true : undefined}
                aria-describedby={
                  fieldErrors.name !== undefined ? `${nameId}-error` : undefined
                }
                className={`app-input app-input--with-icon${
                  fieldErrors.name !== undefined ? ' app-input--invalid' : ''
                }`}
              />
            </div>
            {fieldErrors.name !== undefined && (
              <p id={`${nameId}-error`} role="alert" className="app-field-error">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={emailId} className="app-field-label">
              Email (cannot be changed)
            </label>
            <div className="app-input-wrap">
              <span className="app-input-wrap__icon">
                <Mail aria-hidden="true" />
              </span>
              <input
                id={emailId}
                name="email"
                type="email"
                value={loadState.user.email}
                readOnly
                disabled
                className="app-input app-input--with-icon"
              />
            </div>
          </div>

          <p className="profile-form__member">
            Member since {formatDate(loadState.user.createdAt)}
          </p>

          <button
            type="submit"
            disabled={saving}
            className="app-btn app-btn--primary profile-form__submit"
          >
            {saving && <span className="app-spinner" aria-hidden="true" />}
            {saving ? 'Saving changes…' : 'Save changes'}
          </button>
        </form>
      )}
    </AppShell>
  );
}
