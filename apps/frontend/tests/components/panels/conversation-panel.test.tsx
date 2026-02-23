import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConversationPanel } from '../../../src/components/right-panel/conversation-panel';
import type { Message } from '../../../src/types';

vi.mock('../../../src/constants/icons', () => ({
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
    const items = container.querySelectorAll('.py-2\\.5.border-b');
    // Newest (Bob) should be first
    expect(items[0].textContent).toContain('Bob');
    expect(items[1].textContent).toContain('Alice');
  });
});
