import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MapCanvas } from '../../../src/components/map/map-canvas';
import type { Location, Agent, Message } from '../../../src/types';

const mockLocations: Location[] = [
  { id: 'town_square', name: 'Town Square', type: 'public' },
  { id: 'cafe', name: 'Cafe', type: 'business' },
  { id: 'bank', name: 'Bank', type: 'service' },
];

const mockAgents: Agent[] = [
  { id: 'agent-1', name: 'Alice', location: 'town_square', balance: 1000 },
  { id: 'agent-2', name: 'Bob', location: 'cafe', balance: 500 },
];

const mockMessages: Message[] = [];

describe('MapCanvas', () => {
  it('renders locations on the map', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <MapCanvas
        locations={mockLocations}
        agents={mockAgents}
        messages={mockMessages}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    // Town Square should be visible (not filtered out)
    expect(screen.getByText('Town Square')).toBeDefined();
    expect(screen.getByText('Cafe')).toBeDefined();
    expect(screen.getByText('Bank')).toBeDefined();
  });

  it('filters out stock_exchange location', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    const locationsWithStockExchange: Location[] = [
      { id: 'stock_exchange', name: 'Stock Exchange', type: 'business' },
      { id: 'town_square', name: 'Town Square', type: 'public' },
    ];

    render(
      <MapCanvas
        locations={locationsWithStockExchange}
        agents={[]}
        messages={mockMessages}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    // Stock Exchange should not be visible
    expect(screen.queryByText('Stock Exchange')).toBeNull();
    // Town Square should still be visible
    expect(screen.getByText('Town Square')).toBeDefined();
  });

  it('renders agents on the map', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <MapCanvas
        locations={mockLocations}
        agents={mockAgents}
        messages={mockMessages}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    // Agents should be rendered with their names
    expect(screen.getByText('Alice')).toBeDefined();
    expect(screen.getByText('Bob')).toBeDefined();
  });

  it('calls onLocationClick when location is clicked', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <MapCanvas
        locations={mockLocations}
        agents={[]}
        messages={mockMessages}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    const townSquare = screen.getByText('Town Square');
    fireEvent.click(townSquare);

    expect(handleLocationClick).toHaveBeenCalledWith(mockLocations[0]);
  });

  it('calls onAgentClick when agent is clicked', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    render(
      <MapCanvas
        locations={mockLocations}
        agents={mockAgents}
        messages={mockMessages}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    const alice = screen.getByText('Alice');
    fireEvent.click(alice);

    expect(handleAgentClick).toHaveBeenCalledWith(mockAgents[0]);
  });

  it('toggles fullscreen when button is clicked', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    const { container } = render(
      <MapCanvas
        locations={mockLocations}
        agents={[]}
        messages={mockMessages}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    // Find the fullscreen button (it's inside the component)
    const button = container.querySelector('button');
    expect(button).toBeDefined();

    // Click to enter fullscreen
    fireEvent.click(button!);

    // First child is backdrop, second child is the map container
    const mapContainer = container.children[1] as HTMLElement;
    expect(mapContainer.style.position).toBe('fixed');
    expect(mapContainer.style.zIndex).toBe('50');

    // Click again to exit fullscreen
    fireEvent.click(button!);
    expect(mapContainer.style.position).toBe('relative');
  });

  it('renders SVG background', () => {
    const handleLocationClick = vi.fn();
    const handleAgentClick = vi.fn();

    const { container } = render(
      <MapCanvas
        locations={mockLocations}
        agents={[]}
        messages={mockMessages}
        onLocationClick={handleLocationClick}
        onAgentClick={handleAgentClick}
      />
    );

    // Check that SVG background element exists (the one with viewBox 0 0 100 100)
    const svgElements = container.querySelectorAll('svg');
    const mapSvg = Array.from(svgElements).find(svg => svg.getAttribute('viewBox') === '0 0 100 100');
    expect(mapSvg).toBeDefined();
  });
});
