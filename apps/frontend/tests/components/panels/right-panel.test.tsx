import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { RightPanel } from '../../../src/components/right-panel/right-panel';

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

vi.mock('../../src/components/right-panel/activity-log', () => ({
  ActivityLogPanel: () => <div data-testid="activity-log">ActivityLog</div>,
}));

vi.mock('../../src/components/right-panel/conversation-panel', () => ({
  ConversationPanel: () => <div data-testid="conversation-panel">Conversations</div>,
}));

describe('RightPanel', () => {
  const defaultProps = {
    activityLogs: [],
    locations: [],
    messages: [],
  };

  it('renders two tab buttons', () => {
    render(<RightPanel {...defaultProps} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
  });

  it('default shows activity log (dispatches tab active)', () => {
    render(<RightPanel {...defaultProps} />);
    expect(screen.getByTestId('activity-log')).toBeInTheDocument();
    expect(screen.queryByTestId('conversation-panel')).toBeNull();
  });

  it('clicking conversations tab switches to ConversationPanel', () => {
    render(<RightPanel {...defaultProps} />);
    // Tab labels are uppercased via .toUpperCase()
    const conversationsTab = screen.getByText('SOCIAL.CONVERSATIONS');
    fireEvent.click(conversationsTab);
    expect(screen.getByTestId('conversation-panel')).toBeInTheDocument();
    expect(screen.queryByTestId('activity-log')).toBeNull();
  });
});
