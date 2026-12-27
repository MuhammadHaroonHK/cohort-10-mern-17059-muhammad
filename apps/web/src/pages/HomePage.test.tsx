import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import {
  useAuth,
  type AuthContextValue,
} from '../features/auth/context/AuthContext';
import type { PublicUser } from '../features/auth/types';
import { HomePage } from './HomePage';

jest.mock('../features/auth/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

const useAuthMock = jest.mocked(useAuth);

const publicUser: PublicUser = {
  id: 'user-1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  createdAt: '2027-01-01T00:00:00.000Z',
};

function mockAuth(overrides: Partial<AuthContextValue> = {}): void {
  useAuthMock.mockReturnValue({
    login: jest.fn(),
    logout: jest.fn(),
    refreshProfile: jest.fn().mockResolvedValue(publicUser),
    register: jest.fn(),
    status: 'unauthenticated',
    updateProfile: jest.fn(),
    user: null,
    ...overrides,
  });
}

async function renderLanding() {
  const result = render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );

  await screen.findByRole('textbox', { name: 'Note content' });
  return result;
}

describe('HomePage', () => {
  beforeEach(() => {
    useAuthMock.mockReset();
  });

  it('renders the landing content and public account links for visitors', async () => {
    mockAuth();
    await renderLanding();

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Your lecture notes and work notes, easy to find again.',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Write with headings, lists and code. Tag it. Search it later.')).toBeInTheDocument();

    const brandLinks = screen.getAllByRole('link', { name: 'Notes App home' });
    expect(brandLinks).toHaveLength(2);
    for (const link of brandLinks) {
      expect(link).toHaveAttribute('href', '/');
    }

    expect(screen.getAllByRole('link', { name: 'Create account' })).toHaveLength(3);
    for (const link of screen.getAllByRole('link', { name: 'Create account' })) {
      expect(link).toHaveAttribute('href', '/register');
    }

    expect(screen.getAllByRole('link', { name: 'Sign in' })).toHaveLength(3);
    for (const link of screen.getAllByRole('link', { name: 'Sign in' })) {
      expect(link).toHaveAttribute('href', '/login');
    }

    expect(screen.getByRole('heading', { name: 'Find the line you half remember' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'One notebook for the whole week' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'How it works' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Your notes stay yours' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Questions' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Start with today’s lecture.' })).toBeInTheDocument();

    expect(
      screen.getByRole('group', { name: 'Example search results for index' }),
    ).toHaveTextContent('2 notes match');
    expect(
      screen.getByRole('group', { name: 'Example notebook organized by tags' }),
    ).toHaveTextContent('Exam revision plan');
    expect(screen.getByText('3. Find')).toBeInTheDocument();
    expect(
      screen.getByText('Importing adds notes and never overwrites existing ones.'),
    ).toBeInTheDocument();
  });

  it('shows authenticated destinations instead of sign-up links', async () => {
    mockAuth({ status: 'authenticated', user: publicUser });
    await renderLanding();

    const notesLinks = screen.getAllByRole('link', { name: 'Open your notes' });
    expect(notesLinks).toHaveLength(4);
    for (const link of notesLinks) {
      expect(link).toHaveAttribute('href', '/notes');
    }

    expect(screen.queryByRole('link', { name: 'Create account' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument();
  });

  it('loads the shared Tiptap demo without per-line placeholders', async () => {
    const user = userEvent.setup();
    mockAuth();
    const { container } = await renderLanding();

    const editor = screen.getByRole('textbox', { name: 'Note content' });
    expect(editor).toHaveAttribute('aria-multiline', 'true');
    expect(screen.getByRole('heading', { name: 'Lecture 6: Database indexing' })).toBeInTheDocument();
    expect(
      screen.getByText(/find rows without reading the whole table\./),
    ).toBeInTheDocument();
    expect(screen.getByText('Faster reads')).toBeInTheDocument();
    expect(screen.getByText('Slightly slower writes')).toBeInTheDocument();
    expect(screen.getByText('Try the editor. This demo is not saved.')).toBeInTheDocument();

    expect(container.querySelector('.landing-editor__empty-paragraph')).toBeNull();
    expect(container.querySelector('.editor-empty-paragraph')).toBeNull();
    expect(screen.queryByText('Start writing…')).not.toBeInTheDocument();

    const toolbar = screen.getByRole('toolbar', { name: 'Formatting' });
    const boldButton = within(toolbar).getByRole('button', { name: 'Bold' });
    expect(within(toolbar).getByRole('button', { name: 'Undo' })).toBeDisabled();

    await waitFor(() => {
      expect(boldButton).toHaveAttribute('aria-pressed', 'true');
    });

    await user.click(boldButton);
    await waitFor(() => {
      expect(boldButton).toHaveAttribute('aria-pressed', 'false');
    });

    await user.click(boldButton);
    await waitFor(() => {
      expect(boldButton).toHaveAttribute('aria-pressed', 'true');
    });
  });

  it('expands one FAQ answer at a time and toggles the active item closed', async () => {
    const user = userEvent.setup();
    mockAuth();
    await renderLanding();

    const firstQuestion = screen.getByRole('button', {
      name: 'Can other people see my notes?',
    });
    const secondQuestion = screen.getByRole('button', {
      name: 'Can I take my notes out?',
    });

    expect(firstQuestion).toHaveAttribute('aria-expanded', 'true');
    expect(secondQuestion).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.getByRole('region', { name: 'Can other people see my notes?' }),
    ).toHaveTextContent('No. Each account sees only its own notes and tags.');
    expect(screen.queryByText(/^Yes\. Export all your notes/)).not.toBeInTheDocument();

    await user.click(secondQuestion);

    expect(secondQuestion).toHaveAttribute('aria-expanded', 'true');
    expect(firstQuestion).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('No. Each account sees only its own notes and tags.')).not.toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'Can I take my notes out?' }),
    ).toHaveTextContent('Yes. Export all your notes as a JSON file whenever you like.');

    await user.click(secondQuestion);

    expect(secondQuestion).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('region', { name: 'Can I take my notes out?' })).not.toBeInTheDocument();
  });
});
