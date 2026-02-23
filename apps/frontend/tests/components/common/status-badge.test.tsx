import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../../../src/components/common/status-badge';

describe('StatusBadge', () => {
  it('online renders green-colored dot', () => {
    const { container } = render(<StatusBadge isOnline={true} />);
    const dot = container.querySelector('span.rounded-full');
    expect(dot).toBeInTheDocument();
    expect(dot?.getAttribute('style')).toContain('var(--color-accent-green)');
  });

  it('offline renders muted-colored dot', () => {
    const { container } = render(<StatusBadge isOnline={false} />);
    const dot = container.querySelector('span.rounded-full');
    expect(dot).toBeInTheDocument();
    expect(dot?.getAttribute('style')).toContain('var(--color-text-muted)');
  });

  it('showLabel=true shows Online text', () => {
    render(<StatusBadge isOnline={true} showLabel={true} />);
    expect(screen.getByText('Online')).toBeInTheDocument();
  });

  it('showLabel=true shows Offline text', () => {
    render(<StatusBadge isOnline={false} showLabel={true} />);
    expect(screen.getByText('Offline')).toBeInTheDocument();
  });

  it('default (no showLabel) does not show label text', () => {
    render(<StatusBadge isOnline={true} />);
    expect(screen.queryByText('Online')).toBeNull();
    expect(screen.queryByText('Offline')).toBeNull();
  });
});
