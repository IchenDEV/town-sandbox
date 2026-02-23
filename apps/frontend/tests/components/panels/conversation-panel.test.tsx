import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConversationPanel } from '../../../src/components/right-panel/conversation-panel';
import type { Message } from '../../../src/types';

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

vi.mock('../../src/constants/icons', () => ({
  getAgentAvatar: () => '<svg>mock</svg>',
}));

vi.mock('../../src/constants/icons/agent-icons', () => ({
  getAgentAvatar: () => '<svg>mock</svg>',
}));

describe('ConversationPanel', () => {
  it('empty messages shows noConversations', () => {
    render(<ConversationPanel messages={[]} />);
    expect(screen.getByText('ui.noConversations')).toBeInTheDocument();
  });

  it('renders message with fromName and content', () => {
    const messages: Message[] = [
      { id: '1', from: 'a1', fromName: 'Alice', to: 'a2', toName: 'Bob', content: 'Hello there', timestamp: Date.now() },
    ];
    render(<ConversationPanel messages={messages} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('broadcast message (to=null) shows ui.broadcast', () => {
    const messages: Message[] = [
      { id: '1', from: 'a1', fromName: 'Alice', to: null, toName: null, content: 'Announcement', timestamp: Date.now() },
    ];
    render(<ConversationPanel messages={messages} />);
    expect(screen.getByText('ui.broadcast')).toBeInTheDocument();
  });

  it('messages sorted newest first', () => {
    const messages: Message[] = [
      { id: '1', from: 'a1', fromName: 'Alice', to: 'a2', toName: 'Bob', content: 'First msg', timestamp: 1000 },
      { id: '2', from: 'a2', fromName: 'Bob', to: 'a1', toName: 'Alice', content: 'Second msg', timestamp: 2000 },
    ];
    const { container } = render(<ConversationPanel messages={messages} />);
    const items = container.querySelectorAll('.py-3.border-b');
    // Newest (Bob) should be first
    expect(items[0].textContent).toContain('Bob');
    expect(items[1].textContent).toContain('Alice');
  });
});
