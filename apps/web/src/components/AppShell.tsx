import { useState, type ReactNode } from 'react';
import {
  Archive,
  Layers,
  LogOut,
  Notebook,
  NotebookPen,
  Plus,
  Settings2,
  Tag,
  User,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../features/auth/context/AuthContext';
import { useTags } from '../features/tags/hooks/use-tags';
import type { TagDto } from '../features/tags/types';

interface AppShellProps {
  actions?: ReactNode;
  children: ReactNode;
  contentClassName?: string;
  hideHeader?: boolean;
  mobileTitle?: string;
  showMobileNav?: boolean;
  tags?: TagDto[];
  title?: string;
}

const showLinks = [
  { value: 'active', label: 'Active notes', href: '/notes', icon: Notebook },
  {
    value: 'archived',
    label: 'Archived notes',
    href: '/notes?show=archived',
    icon: Archive,
  },
  { value: 'all', label: 'All notes', href: '/notes?show=all', icon: Layers },
] as const;

function SidebarTagLinks({
  activeTagId,
  tags,
}: {
  activeTagId: string | null;
  tags: TagDto[];
}) {
  if (tags.length === 0) {
    return <p className="app-sidebar__empty">No tags yet</p>;
  }

  return (
    <>
      {tags.map((tag) => (
        <Link
          key={tag.id}
          to={`/notes?tag=${encodeURIComponent(tag.id)}`}
          aria-current={activeTagId === tag.id ? 'page' : undefined}
          className="app-sidebar__link"
        >
          <Tag aria-hidden="true" />
          <span>{tag.name}</span>
        </Link>
      ))}
    </>
  );
}

function SidebarTagsLoader({ activeTagId }: { activeTagId: string | null }) {
  const { state } = useTags();

  if (state.status === 'loading') {
    return <p className="app-sidebar__empty">Loading tags…</p>;
  }

  if (state.status === 'error') {
    return <p className="app-sidebar__empty">Tags unavailable</p>;
  }

  return <SidebarTagLinks activeTagId={activeTagId} tags={state.tags} />;
}

export function AppShell({
  actions,
  children,
  contentClassName,
  hideHeader = false,
  mobileTitle,
  showMobileNav = true,
  tags,
  title,
}: AppShellProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [signingOut, setSigningOut] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const isNotesRoute = location.pathname === '/notes';
  const activeShow = isNotesRoute
    ? (searchParams.get('show') ?? 'active')
    : null;
  const activeTagId = isNotesRoute ? searchParams.get('tag') : null;

  const notesNavActive = isNotesRoute;
  const tagsNavActive = location.pathname === '/tags';
  const profileNavActive = location.pathname === '/profile';

  async function handleLogout(): Promise<void> {
    setSigningOut(true);

    try {
      await logout();
      toast.success('You have been signed out.');
    } catch {
      toast.error(
        'You were signed out on this device, but the server could not be reached to end the session.',
      );
    } finally {
      setSigningOut(false);
    }

    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <div className="app-layout">
        <aside className="app-sidebar" aria-label="Sidebar">
          <Link to="/notes" className="app-sidebar__brand">
            <NotebookPen aria-hidden="true" />
            <span>Notes App</span>
          </Link>

          <Link to="/notes/new" className="app-btn app-btn--primary app-sidebar__new">
            <Plus aria-hidden="true" />
            <span>New note</span>
          </Link>

          <div className="app-sidebar__section">
            <p className="app-sidebar__label">Show</p>
            <nav aria-label="Note views" className="app-sidebar__nav">
              {showLinks.map((item) => {
                const Icon = item.icon;
                const isActive = activeShow === item.value;

                return (
                  <Link
                    key={item.value}
                    to={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className="app-sidebar__link"
                  >
                    <Icon aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="app-sidebar__section">
            <p className="app-sidebar__label">Tags</p>
            <nav aria-label="Tags" className="app-sidebar__nav">
              {tags !== undefined ? (
                <SidebarTagLinks tags={tags} activeTagId={activeTagId} />
              ) : (
                <SidebarTagsLoader activeTagId={activeTagId} />
              )}
              <Link
                to="/tags"
                aria-current={tagsNavActive ? 'page' : undefined}
                className="app-sidebar__link"
              >
                <Settings2 aria-hidden="true" />
                <span>Manage tags</span>
              </Link>
            </nav>
          </div>

          <div className="app-sidebar__section">
            <p className="app-sidebar__label">Account</p>
            <nav aria-label="Account" className="app-sidebar__nav">
              <Link
                to="/profile"
                aria-current={profileNavActive ? 'page' : undefined}
                className="app-sidebar__link"
              >
                <User aria-hidden="true" />
                <span>Profile</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  void handleLogout();
                }}
                disabled={signingOut}
                className="app-sidebar__link"
              >
                <LogOut aria-hidden="true" />
                <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
              </button>
            </nav>
          </div>
        </aside>

        <div className="app-main">
          {!hideHeader && (
            <header className="app-page-header">
              <div className="app-page-header__inner">
                <h1 className="app-page-title" aria-label={title ?? mobileTitle}>
                  <span aria-hidden="true" className="app-page-title__desktop">
                    {title ?? mobileTitle}
                  </span>
                  <span aria-hidden="true" className="app-page-title__mobile">
                    {mobileTitle ?? title}
                  </span>
                </h1>
                {actions !== undefined && (
                  <div className="app-page-actions">{actions}</div>
                )}
              </div>
            </header>
          )}

          <main className={`app-content${contentClassName !== undefined ? ` ${contentClassName}` : ''}`}>
            {children}
          </main>

          {showMobileNav && (
            <nav aria-label="Primary" className="app-mobile-bottom-nav">
              <NavLink
                to="/notes"
                aria-current={notesNavActive ? 'page' : undefined}
                className="app-mobile-nav-link"
              >
                <Notebook aria-hidden="true" />
                <span>Notes</span>
              </NavLink>
              <NavLink
                to="/tags"
                aria-current={tagsNavActive ? 'page' : undefined}
                className="app-mobile-nav-link"
              >
                <Tag aria-hidden="true" />
                <span>Tags</span>
              </NavLink>
              <NavLink
                to="/profile"
                aria-current={profileNavActive ? 'page' : undefined}
                className="app-mobile-nav-link"
              >
                <User aria-hidden="true" />
                <span>Profile</span>
              </NavLink>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
