import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UserMenu } from '../../../src/components/user-menu/user-menu';

vi.mock('../../src/hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string, _params?: Record<string, string | number>) => key,
    language: 'en' as const,
    setLanguage: vi.fn(),
    availableLanguages: ['en', 'zh'],
  }),
  useTranslation: () => ({
    t: (key: string, _params?: Record<string, string | number>) => key,
    language: 'en' as const,
    setLanguage: vi.fn(),
    availableLanguages: ['en', 'zh'],
  }),
}));

vi.mock('../../src/services/i18n', () => ({
  t: (key: string, _params?: Record<string, string | number>) => key,
  initI18n: vi.fn().mockResolvedValue(undefined),
  getLanguage: () => 'en',
  setLanguage: vi.fn().mockResolvedValue(undefined),
  getAvailableLanguages: () => ['en', 'zh'],
  getTranslations: () => ({}),
  default: {
    t: (key: string) => key,
    initI18n: vi.fn().mockResolvedValue(undefined),
    getLanguage: () => 'en',
    setLanguage: vi.fn().mockResolvedValue(undefined),
    getAvailableLanguages: () => ['en', 'zh'],
    getTranslations: () => ({}),
  },
}));

vi.mock('../../src/services/api', () => ({
  logout: vi.fn(),
  changePassword: vi.fn().mockResolvedValue({ success: true }),
  getInviteCodes: vi.fn().mockResolvedValue({ success: true, codes: [] }),
  createInviteCode: vi.fn().mockResolvedValue({ success: true }),
  getMyAgents: vi.fn().mockResolvedValue({ success: true, agents: [] }),
  createAgent: vi.fn().mockResolvedValue({ success: true }),
  deleteAgent: vi.fn().mockResolvedValue({ success: true }),
  deleteInviteCode: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock('../../src/constants/icons/agent-icons', () => ({
  getAgentAvatar: () => '<svg>mock-avatar</svg>',
}));

describe('UserMenu', () => {
  const onClose = vi.fn();

  beforeEach(() => {
    // Clear all cookies
    document.cookie.split(';').forEach(c => {
      document.cookie = c.trim().split('=')[0] + '=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/';
    });
  });

  it('renders null when no user cookie', () => {
    const { container } = render(<UserMenu onClose={onClose} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders user email when cookie exists', () => {
    document.cookie = `user=${encodeURIComponent(JSON.stringify({ email: 'test@example.com', userType: 'user' }))};path=/`;
    render(<UserMenu onClose={onClose} />);
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('renders tab buttons', () => {
    document.cookie = `user=${encodeURIComponent(JSON.stringify({ email: 'test@example.com', userType: 'user' }))};path=/`;
    render(<UserMenu onClose={onClose} />);
    expect(screen.getByText('ui.profile')).toBeInTheDocument();
    expect(screen.getByText('agent.myAgents')).toBeInTheDocument();
  });

  it('tab switching shows agents tab content', () => {
    document.cookie = `user=${encodeURIComponent(JSON.stringify({ email: 'test@example.com', userType: 'user' }))};path=/`;
    render(<UserMenu onClose={onClose} />);
    fireEvent.click(screen.getByText('agent.myAgents'));
    expect(screen.getByText('ui.createNewAgent')).toBeInTheDocument();
  });
});
