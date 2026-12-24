import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import {
  BrandIcon,
  DownloadIcon,
  LockIcon,
  PencilIcon,
  SearchIcon,
  SearchLargeIcon,
  TagIcon,
  UploadIcon,
} from '../components/LandingIcons';
import { useAuth } from '../features/auth/context/AuthContext';
import { LandingFaq } from '../features/landing/components/LandingFaq';

const HeroEditorDemo = lazy(() =>
  import('../features/landing/components/HeroEditorDemo').then((module) => ({
    default: module.HeroEditorDemo,
  })),
);

const privacyPoints = [
  {
    icon: LockIcon,
    text: 'Only you can see your notes and tags. There is no sharing.',
  },
  {
    icon: DownloadIcon,
    text: 'Export all your notes as a JSON file.',
  },
  {
    icon: UploadIcon,
    text: 'Importing adds notes and never overwrites existing ones.',
  },
];

const howSteps = [
  {
    icon: PencilIcon,
    title: '1. Write',
    description: 'Open a new note and format as you go.',
  },
  {
    icon: TagIcon,
    title: '2. Tag',
    description: 'Group it by subject or project.',
  },
  {
    icon: SearchLargeIcon,
    title: '3. Find',
    description: 'Search a word, or filter by tag.',
  },
];

export function HomePage() {
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const primaryCta = isAuthenticated
    ? { to: '/notes', label: 'Open your notes' }
    : { to: '/register', label: 'Create account' };

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-container landing-header__inner">
          <Link to="/" className="landing-brand" aria-label="Notes App home">
            <BrandIcon className="landing-brand__icon" />
            <span>Notes App</span>
          </Link>

          <nav aria-label="Account" className="landing-header__nav">
            {isAuthenticated ? (
              <Link to="/notes" className="landing-btn landing-btn--primary">
                {primaryCta.label}
              </Link>
            ) : (
              <>
                <Link to="/login" className="landing-header__sign-in">
                  Sign in
                </Link>
                <Link to="/register" className="landing-btn landing-btn--primary">
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="landing-hero" aria-labelledby="landing-hero-title">
          <div className="landing-container landing-hero__grid">
            <div className="landing-hero__copy">
              <h1 id="landing-hero-title" className="landing-hero__title">
                Your lecture
                <br />
                notes and work
                <br />
                notes, easy to
                <br />
                find again.
              </h1>
              <p className="landing-hero__lead">
                Write with headings, lists and code. Tag it. Search it later.
              </p>
              <div className="landing-hero__actions">
                <Link to={primaryCta.to} className="landing-btn landing-btn--primary">
                  {primaryCta.label}
                </Link>
                {!isAuthenticated && (
                  <Link to="/login" className="landing-btn landing-btn--secondary">
                    Sign in
                  </Link>
                )}
              </div>
            </div>

            <div className="landing-hero__demo">
              <Suspense
                fallback={
                  <div className="landing-editor" aria-hidden="true">
                    <div className="landing-editor__card landing-editor__card--fallback" />
                    <p className="landing-editor__caption">
                      Try the editor. This demo is not saved.
                    </p>
                  </div>
                }
              >
                <HeroEditorDemo />
              </Suspense>
            </div>
          </div>
        </section>

        <section
          className="landing-section landing-section--light landing-search"
          aria-labelledby="landing-search-title"
        >
          <div className="landing-container landing-split">
            <div className="landing-search__copy">
              <h2 id="landing-search-title" className="landing-section__title">
                Find the line you half
                <br className="landing-desktop-break" />
                remember
              </h2>
              <p className="landing-section__body">
                Search looks in titles and note text. Narrow it by tag, pinned or archived.
              </p>
            </div>

            <div
              className="landing-search__card"
              role="group"
              aria-label="Example search results for index"
            >
              <div className="landing-search__input">
                <SearchIcon className="landing-search__icon" />
                <span>index</span>
              </div>

              <div className="landing-search__results">
                <div className="landing-search__result">
                  <p className="landing-search__result-title">
                    Database <mark>indexing</mark>
                  </p>
                  <p className="landing-search__result-text">
                    An <mark>index</mark> helps the database find rows.
                  </p>
                  <span className="landing-chip">Study</span>
                </div>

                <div className="landing-search__result">
                  <p className="landing-search__result-title">Project meeting</p>
                  <p className="landing-search__result-text">
                    Add an <mark>index</mark> on the email column.
                  </p>
                  <span className="landing-chip">Work</span>
                </div>
              </div>

              <p className="landing-search__count">2 notes match</p>
            </div>
          </div>
        </section>

        <section className="landing-section landing-tags" aria-labelledby="landing-tags-title">
          <div className="landing-container landing-split">
            <div className="landing-tags__copy">
              <h2 id="landing-tags-title" className="landing-section__title">
                One notebook for the
                <br className="landing-desktop-break" />
                whole week
              </h2>
              <p className="landing-section__body">
                Tags keep study, work and personal notes apart.
              </p>
            </div>

            <div
              className="landing-tags__mock"
              role="group"
              aria-label="Example notebook organized by tags"
            >
              <div className="landing-tags__tabs">
                <span className="landing-tags__tab landing-tags__tab--active">Study</span>
                <span className="landing-tags__tab">Work</span>
                <span className="landing-tags__tab">Personal</span>
              </div>

              <div className="landing-tags__content">
                <p className="landing-tags__title">Exam revision plan</p>
                <ol className="landing-tags__list">
                  <li>Normalisation and keys</li>
                  <li>Transactions</li>
                  <li>Indexing practice questions</li>
                </ol>
                <div className="landing-tags__chips">
                  <span className="landing-chip">Study</span>
                  <span className="landing-chip">Exams</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          className="landing-section landing-section--light landing-how"
          aria-labelledby="landing-how-title"
        >
          <div className="landing-container">
            <h2 id="landing-how-title" className="landing-section__title">
              How it works
            </h2>

            <ol className="landing-how__steps">
              {howSteps.map((step) => {
                const Icon = step.icon;

                return (
                  <li key={step.title} className="landing-how__step">
                    <Icon className="landing-how__icon" />
                    <h3 className="landing-how__step-title">{step.title}</h3>
                    <p className="landing-how__step-body">{step.description}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section
          className="landing-section landing-privacy"
          aria-labelledby="landing-privacy-title"
        >
          <div className="landing-container landing-split">
            <div className="landing-privacy__copy">
              <h2 id="landing-privacy-title" className="landing-section__title">
                Your notes stay yours
              </h2>
              <p className="landing-section__body">
                Private by default, and you can take a copy whenever you like.
              </p>
            </div>

            <ul className="landing-privacy__list">
              {privacyPoints.map((point) => {
                const Icon = point.icon;

                return (
                  <li key={point.text} className="landing-privacy__item">
                    <Icon className="landing-privacy__icon" />
                    <span>{point.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section
          className="landing-section landing-section--light landing-faq"
          aria-labelledby="landing-faq-title"
        >
          <div className="landing-container landing-split">
            <div className="landing-faq__copy">
              <h2 id="landing-faq-title" className="landing-section__title">
                Questions
              </h2>
              <p className="landing-section__body">Short answers before you sign up.</p>
            </div>

            <LandingFaq />
          </div>
        </section>

        <section className="landing-cta" aria-labelledby="landing-cta-title">
          <div className="landing-container landing-cta__inner">
            <h2 id="landing-cta-title" className="landing-cta__title">
              Start with today’s lecture.
            </h2>
            <Link to={primaryCta.to} className="landing-btn landing-btn--primary">
              {primaryCta.label}
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <Link to="/" className="landing-brand" aria-label="Notes App home">
            <BrandIcon className="landing-brand__icon" />
            <span>Notes App</span>
          </Link>

          {isAuthenticated ? (
            <Link to="/notes" className="landing-footer__sign-in">
              Open your notes
            </Link>
          ) : (
            <Link to="/login" className="landing-footer__sign-in">
              Sign in
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}
