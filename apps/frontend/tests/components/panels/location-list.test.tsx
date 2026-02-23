import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LocationList } from '../../../src/components/location-list/location-list';
import type { Location, Agent } from '../../../src/types';

const mockLocations: Location[] = [
  { id: 'town_square', name: 'Town Square', type: 'public', vibeTags: ['lively', 'historic'] },
  { id: 'cafe', name: 'Cozy Cafe', type: 'business', description: 'Fresh coffee and pastry specials' },
  { id: 'bank', name: 'City Bank', type: 'service' },
];

const mockAgents: Agent[] = [
  { id: 'agent-1', name: 'Alice', location: 'town_square', balance: 1000 },
  { id: 'agent-2', name: 'Bob', location: 'cafe', balance: 500 },
];

const mockAllAgents: Agent[] = [
  { id: 'agent-1', name: 'Alice', location: 'town_square', balance: 1000 },
  { id: 'agent-2', name: 'Bob', location: 'cafe', balance: 500 },
  { id: 'agent-3', name: 'Charlie', location: 'bank', balance: 750 },
];

describe('LocationList', () => {
  it('renders Places section with locations', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <LocationList
        locations={mockLocations}
        agents={mockAgents}
        allAgents={mockAllAgents}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    expect(screen.getByText('Town Square')).toBeDefined();
    expect(screen.getByText('Cozy Cafe')).toBeDefined();
    expect(screen.getByText('City Bank')).toBeDefined();
  });

  it('renders Residents section with agents', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <LocationList
        locations={mockLocations}
        agents={mockAgents}
        allAgents={mockAllAgents}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    const aliceElements = screen.getAllByText('Alice');
    expect(aliceElements.length).toBeGreaterThan(0);
    const bobElements = screen.getAllByText('Bob');
    expect(bobElements.length).toBeGreaterThan(0);
    const charlieElements = screen.getAllByText('Charlie');
    expect(charlieElements.length).toBeGreaterThan(0);
  });

  it('filters out stock_exchange from visible locations', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    const locationsWithStockExchange: Location[] = [
      ...mockLocations,
      { id: 'stock_exchange', name: 'Stock Exchange', type: 'business' },
    ];

    render(
      <LocationList
        locations={locationsWithStockExchange}
        agents={mockAgents}
        allAgents={mockAllAgents}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    expect(screen.queryByText('Stock Exchange')).toBeNull();
  });

  it('shows agents in location cards when agents are present', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <LocationList
        locations={mockLocations}
        agents={mockAgents}
        allAgents={mockAllAgents}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    const aliceElements = screen.getAllByText('Alice');
    expect(aliceElements.length).toBeGreaterThan(0);
  });

  it('shows "No residents..." when allAgents is empty', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <LocationList
        locations={mockLocations}
        agents={[]}
        allAgents={[]}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    expect(screen.getByText('world.empty')).toBeDefined();
  });

  it('calls onLocationClick when location is clicked', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <LocationList
        locations={mockLocations}
        agents={mockAgents}
        allAgents={mockAllAgents}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    const cafe = screen.getByText('Cozy Cafe');
    fireEvent.click(cafe);

    expect(handleLocationClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'cafe', name: 'Cozy Cafe' })
    );
  });

  it('calls onAgentClick when agent is clicked', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <LocationList
        locations={mockLocations}
        agents={mockAgents}
        allAgents={mockAllAgents}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    // Charlie only appears in Residents section (not in location cards)
    const charlie = screen.getByText('Charlie');
    fireEvent.click(charlie);

    expect(handleAgentClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'agent-3', name: 'Charlie' })
    );
  });

  it('displays section headers', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <LocationList
        locations={mockLocations}
        agents={mockAgents}
        allAgents={mockAllAgents}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    expect(screen.getByText('ui.places')).toBeDefined();
    expect(screen.getByText(/world\.residents/)).toBeDefined();
  });

  it('displays section headers with counts', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <LocationList
        locations={mockLocations}
        agents={mockAgents}
        allAgents={mockAllAgents}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    const residentsHeader = screen.getByText(/world\.residents/);
    expect(residentsHeader).toBeDefined();
    expect(residentsHeader.closest('[class]')?.textContent).toContain('3');
  });

  it('shows tag-based or description-based subtitle for places', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <LocationList
        locations={mockLocations}
        agents={mockAgents}
        allAgents={mockAllAgents}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    expect(screen.getByText('#lively #historic')).toBeDefined();
    expect(screen.getByText('Fresh coffee and pastry specials')).toBeDefined();
  });
});
