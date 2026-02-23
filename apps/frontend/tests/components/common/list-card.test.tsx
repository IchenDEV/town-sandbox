import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ListCard } from '../../../src/components/common/list-card';

describe('ListCard', () => {
  it('renders title', () => {
    render(<ListCard title="Test Title" />);
    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });

  it('renders subtitle when provided', () => {
    render(<ListCard title="Title" subtitle="Sub text" />);
    expect(screen.getByText('Sub text')).toBeInTheDocument();
  });

  it('does not render subtitle when not provided', () => {
    const { container } = render(<ListCard title="Title" />);
    // Only the title div should exist inside the text container
    const textContainer = container.querySelector('.flex-1.min-w-0');
    expect(textContainer?.children.length).toBe(1);
  });

  it('onClick callback fires', () => {
    const onClick = vi.fn();
    render(<ListCard title="Clickable" onClick={onClick} />);
    fireEvent.click(screen.getByText('Clickable'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('renders children', () => {
    render(
      <ListCard title="Title">
        <span>Child content</span>
      </ListCard>
    );
    expect(screen.getByText('Child content')).toBeInTheDocument();
  });

  it('renders icon via dangerouslySetInnerHTML', () => {
    const { container } = render(<ListCard title="Title" icon="<svg>test-icon</svg>" />);
    const iconDiv = container.querySelector('[dangerouslysetinnerhtml]') ||
      container.querySelector('.flex-shrink-0.mr-3');
    expect(iconDiv).toBeInTheDocument();
    expect(iconDiv?.innerHTML).toBe('<svg>test-icon</svg>');
  });

  it('renders badge', () => {
    render(<ListCard title="Title" badge={<span>Badge</span>} />);
    expect(screen.getByText('Badge')).toBeInTheDocument();
  });
});
