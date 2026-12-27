import { Link } from 'react-router-dom';
import { FileQuestion, NotebookPen } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="public-page">
      <header className="public-header">
        <div className="public-header__inner">
          <Link to="/" className="public-brand">
            <NotebookPen aria-hidden="true" />
            <span>Notes App</span>
          </Link>

          <nav aria-label="Account" className="public-header__nav">
            <Link to="/login" className="public-header__signin">
              Sign in
            </Link>
            <Link to="/register" className="app-btn app-btn--primary">
              Create account
            </Link>
          </nav>
        </div>
      </header>

      <main className="not-found">
        <FileQuestion aria-hidden="true" className="not-found__icon" />
        <h1 className="not-found__title">Page not found</h1>
        <Link to="/" className="app-btn app-btn--primary not-found__action">
          Return home
        </Link>
      </main>
    </div>
  );
}
