import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('../../src/services/api', () => ({
  getAgentInventory: vi.fn().mockResolvedValue({ success: false, inventory: [] }),
  getAgentStocks: vi.fn().mockResolvedValue({ success: false, portfolio: [] }),
}));

import { DetailModal } from '../../../src/components/detail-modal/detail-modal';
import type { Location, Agent } from '../../../src/types';

describe('DetailModal', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when isOpen is false', () => {
    render(
      <DetailModal
        isOpen={false}
        type="location"
        item={{ id: '1', name: 'Test', type: 'shop' }}
        onClose={mockOnClose}
      />
    );
    expect(screen.queryByText('Test')).toBeNull();
  });

  it('does not render when type is null', () => {
    render(
      <DetailModal
        isOpen={true}
        type={null}
        item={{ id: '1', name: 'Test', type: 'shop' }}
        onClose={mockOnClose}
      />
    );
    expect(screen.queryByText('Details')).toBeNull();
  });

  it('renders location details correctly', () => {
    const location: Location = {
      id: 'loc-1',
      name: 'Coffee Shop',
      type: 'cafe',
      description: 'A cozy coffee shop',
      vibeTags: ['cozy', 'social'],
      typicalVisitors: ['students', 'freelancers'],
      highlights: ['single-origin coffee', 'fresh pastries'],
      openHours: { start: 8, end: 18 },
      services: ['Coffee', 'Pastries'],
    };

    render(
      <DetailModal
        isOpen={true}
        type="location"
        item={location}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Coffee Shop')).toBeDefined();
    expect(screen.getByText('cafe')).toBeDefined();
    expect(screen.getByText('A cozy coffee shop')).toBeDefined();
    expect(screen.getByText('8:00 - 18:00')).toBeDefined();
    expect(screen.getByText('Coffee, Pastries')).toBeDefined();
    expect(screen.getByText('cozy, social')).toBeDefined();
    expect(screen.getByText('students, freelancers')).toBeDefined();
    expect(screen.getByText('single-origin coffee, fresh pastries')).toBeDefined();
  });

  it('renders agent details correctly when agent has no balance', () => {
    const agent: Agent = {
      id: 'agent-zero',
      name: 'Zero Balance',
      location: 'town_square',
      balance: 0,
    };

    render(
      <DetailModal
        isOpen={true}
        type="agent"
        item={agent}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Zero Balance')).toBeDefined();
    expect(screen.getByText('0')).toBeDefined();
  });

  it('renders agent details correctly', () => {
    const agent: Agent = {
      id: 'agent-1',
      name: 'Test Agent',
      location: 'loc-1',
      balance: 1000,
    };

    render(
      <DetailModal
        isOpen={true}
        type="agent"
        item={agent}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Test Agent')).toBeDefined();
    expect(screen.getByText('agent-1')).toBeDefined();
    expect(screen.getByText('loc-1')).toBeDefined();
    expect(screen.getByText('1000')).toBeDefined();
  });

  it('uses locationName function for agent location', () => {
    const agent: Agent = {
      id: 'agent-1',
      name: 'Test Agent',
      location: 'loc-1',
      balance: 500,
    };

    render(
      <DetailModal
        isOpen={true}
        type="agent"
        item={agent}
        locationName={(id) => `Location: ${id}`}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Location: loc-1')).toBeDefined();
  });

  it('calls onClose when close button is clicked', () => {
    const location: Location = {
      id: 'loc-1',
      name: 'Test Location',
      type: 'shop',
    };

    render(
      <DetailModal
        isOpen={true}
        type="location"
        item={location}
        onClose={mockOnClose}
      />
    );

    const closeButton = screen.getByRole('button');
    fireEvent.click(closeButton);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('renders default values when optional fields are missing', () => {
    const location: Location = {
      id: 'loc-1',
      name: 'Test Location',
      type: 'shop',
    };

    render(
      <DetailModal
        isOpen={true}
        type="location"
        item={location}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('-')).toBeDefined();
  });

  it('renders agent with location name when locationName function provided', () => {
    const agent: Agent = {
      id: 'agent-1',
      name: 'Alice',
      location: 'cafe',
      balance: 100,
    };

    render(
      <DetailModal
        isOpen={true}
        type="agent"
        item={agent}
        locationName={(id) => id === 'cafe' ? 'Cozy Cafe' : id}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText('Cozy Cafe')).toBeDefined();
  });
});
