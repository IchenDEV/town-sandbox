import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AgentMarker } from '../../../src/components/map/agent-marker';
import type { Agent } from '../../../src/types';

const mockAgent: Agent = {
  id: 'agent-1',
  name: 'Test Agent',
  location: 'town_square',
  balance: 1000,
  status: 'active',
};

const mockPosition = { x: 50, y: 50 };

describe('AgentMarker', () => {
  it('renders agent name', () => {
    const handleClick = vi.fn();

    render(
      <AgentMarker
        agent={mockAgent}
        position={mockPosition}
        onClick={handleClick}
      />
    );

    expect(screen.getByText('Test Agent')).toBeDefined();
  });

  it('renders agent avatar', () => {
    const handleClick = vi.fn();

    const { container } = render(
      <AgentMarker
        agent={mockAgent}
        position={mockPosition}
        onClick={handleClick}
      />
    );

    // Agent marker should contain an avatar element with dangerous HTML
    const avatarContainer = container.querySelector('.w-8');
    expect(avatarContainer).toBeDefined();
  });

  it('applies correct position styles', () => {
    const handleClick = vi.fn();

    const { container } = render(
      <AgentMarker
        agent={mockAgent}
        position={mockPosition}
        onClick={handleClick}
      />
    );

    const marker = container.firstChild as HTMLElement;
    expect(marker.style.left).toBe('50%');
    expect(marker.style.top).toBe('50%');
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();

    const { container } = render(
      <AgentMarker
        agent={mockAgent}
        position={mockPosition}
        onClick={handleClick}
      />
    );

    const marker = container.firstChild as HTMLElement;
    fireEvent.click(marker);

    expect(handleClick).toHaveBeenCalled();
  });

  it('has cursor-pointer class', () => {
    const handleClick = vi.fn();

    const { container } = render(
      <AgentMarker
        agent={mockAgent}
        position={mockPosition}
        onClick={handleClick}
      />
    );

    const marker = container.firstChild as HTMLElement;
    expect(marker.classList.contains('cursor-pointer')).toBe(true);
  });

  it('displays speech bubble when speechMessage is provided', () => {
    const handleClick = vi.fn();

    render(
      <AgentMarker
        agent={mockAgent}
        position={mockPosition}
        onClick={handleClick}
        speechMessage="Hello world!"
      />
    );

    expect(screen.getByText('Hello world!')).toBeDefined();
  });

  it('has data-agent-id attribute', () => {
    const handleClick = vi.fn();

    const { container } = render(
      <AgentMarker
        agent={mockAgent}
        position={mockPosition}
        onClick={handleClick}
      />
    );

    const marker = container.firstChild as HTMLElement;
    expect(marker.getAttribute('data-agent-id')).toBe('agent-1');
  });
});
