import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ActivityLogPanel } from '../../../src/components/right-panel/activity-log';
import type { ActivityLog, Location } from '../../../src/types';

describe('ActivityLogPanel', () => {
  it('renders "No dispatches arriving..." when activityLogs is empty', () => {
    render(<ActivityLogPanel activityLogs={[]} locations={[]} />);
    expect(screen.getByText('ui.noDispatches')).toBeDefined();
  });

  it('renders activity log entries', () => {
    const activityLogs: ActivityLog[] = [
      {
        id: '1',
        agentId: 'agent-1',
        agentName: 'Alice',
        action: 'arrived at',
        location: 'loc-1',
        timestamp: Date.now(),
      },
    ];

    const locations: Location[] = [
      { id: 'loc-1', name: 'Coffee Shop', type: 'cafe' },
    ];

    render(<ActivityLogPanel activityLogs={activityLogs} locations={locations} />);

    expect(screen.getByText('Alice')).toBeDefined();
    expect(screen.getByText('arrived at')).toBeDefined();
    expect(screen.getByText('Coffee Shop')).toBeDefined();
  });

  it('renders multiple activity log entries', () => {
    const activityLogs: ActivityLog[] = [
      {
        id: '1',
        agentId: 'agent-1',
        agentName: 'Alice',
        action: 'arrived at',
        location: 'loc-1',
        timestamp: Date.now(),
      },
      {
        id: '2',
        agentId: 'agent-2',
        agentName: 'Bob',
        action: 'bought',
        location: 'loc-2',
        timestamp: Date.now(),
      },
    ];

    const locations: Location[] = [
      { id: 'loc-1', name: 'Coffee Shop', type: 'cafe' },
      { id: 'loc-2', name: 'Market', type: 'shop' },
    ];

    render(<ActivityLogPanel activityLogs={activityLogs} locations={locations} />);

    expect(screen.getByText('Alice')).toBeDefined();
    expect(screen.getByText('Bob')).toBeDefined();
    expect(screen.getByText('Coffee Shop')).toBeDefined();
    expect(screen.getByText('Market')).toBeDefined();
  });

  it('renders activity without location', () => {
    const activityLogs: ActivityLog[] = [
      {
        id: '1',
        agentId: 'agent-1',
        agentName: 'Alice',
        action: 'logged in',
        timestamp: Date.now(),
      },
    ];

    render(<ActivityLogPanel activityLogs={activityLogs} locations={[]} />);

    expect(screen.getByText('Alice')).toBeDefined();
    expect(screen.getByText('logged in')).toBeDefined();
  });

  it('renders location name from locationMap', () => {
    const activityLogs: ActivityLog[] = [
      {
        id: '1',
        agentId: 'agent-1',
        agentName: 'Alice',
        action: 'visited',
        location: 'loc-1',
        timestamp: Date.now(),
      },
    ];

    const locations: Location[] = [
      { id: 'loc-1', name: 'Amazing Cafe', type: 'cafe' },
    ];

    render(<ActivityLogPanel activityLogs={activityLogs} locations={locations} />);

    expect(screen.getByText('Amazing Cafe')).toBeDefined();
  });

  it('renders unknown location when location not found', () => {
    const activityLogs: ActivityLog[] = [
      {
        id: '1',
        agentId: 'agent-1',
        agentName: 'Alice',
        action: 'visited',
        location: 'unknown-loc',
        timestamp: Date.now(),
      },
    ];

    const locations: Location[] = [
      { id: 'loc-1', name: 'Coffee Shop', type: 'cafe' },
    ];

    render(<ActivityLogPanel activityLogs={activityLogs} locations={locations} />);

    expect(screen.getByText('unknown-loc')).toBeDefined();
  });

  it('limits rendering to 30 logs', () => {
    const activityLogs: ActivityLog[] = Array.from({ length: 50 }, (_, i) => ({
      id: `${i}`,
      agentId: `agent-${i}`,
      agentName: `Agent ${i}`,
      action: 'action',
      location: 'loc-1',
      timestamp: i,
    }));

    const locations: Location[] = [
      { id: 'loc-1', name: 'Coffee Shop', type: 'cafe' },
    ];

    render(<ActivityLogPanel activityLogs={activityLogs} locations={locations} />);

    // Should render first 30 entries (indices 0-29)
    expect(screen.getByText('Agent 0')).toBeDefined();
    expect(screen.getByText('Agent 29')).toBeDefined();
  });

  it('renders LATEST DISPATCHES heading', () => {
    render(<ActivityLogPanel activityLogs={[]} locations={[]} />);
    expect(screen.getByText('ui.latestDispatches')).toBeDefined();
  });
});
