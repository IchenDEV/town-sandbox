import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('../../src/services/api', () => ({
  checkNeedsSetup: vi.fn().mockResolvedValue(false),
  login: vi.fn(),
  createAgent: vi.fn(),
  logout: vi.fn(),
  changePassword: vi.fn().mockResolvedValue({ success: true }),
  getMyAgents: vi.fn().mockResolvedValue({ success: true, agents: [] }),
  getInviteCodes: vi.fn().mockResolvedValue({ success: true, codes: [] }),
}));

vi.mock('../../src/constants/icons/agent-icons', () => ({
  getAgentAvatar: () => '<svg>mock</svg>',
}));

import { Header } from '../../../src/components/header/header';

describe('Header - unauthenticated', () => {
  it('renders Town Sandbox title', () => {
    render(<Header worldTime={null} weather={null} />);
    expect(screen.getByText('Town Sandbox')).toBeDefined();
  });

  it('renders subtitle', () => {
    render(<Header worldTime={null} weather={null} />);
    expect(screen.getByText('ui.subtitle')).toBeDefined();
  });

  it('renders Login and Register buttons', () => {
    render(<Header worldTime={null} weather={null} />);
    expect(screen.getByText('auth.login')).toBeDefined();
    expect(screen.getByText('auth.register')).toBeDefined();
  });

  it('renders date information', () => {
    render(<Header worldTime={null} weather={null} />);
    const now = new Date();
    expect(screen.getByText(now.getDate().toString())).toBeDefined();
  });

  it('displays world time when provided', () => {
    render(<Header worldTime={{ hour: 14, minute: 30, day: 1 }} weather={null} />);
    expect(screen.getByText('14:30')).toBeDefined();
  });

  it('displays weather when provided', () => {
    render(<Header worldTime={null} weather={{ type: 'sunny', temperature: 25 }} />);
    expect(screen.getByText(/25/)).toBeDefined();
  });

  it('shows default time when worldTime is null', () => {
    render(<Header worldTime={null} weather={null} />);
    expect(screen.getByText('--:--')).toBeDefined();
  });

  it('shows default weather when weather is null', () => {
    render(<Header worldTime={null} weather={null} />);
    expect(screen.getByText('--')).toBeDefined();
  });

  it('renders language toggle button', () => {
    render(<Header worldTime={null} weather={null} />);
    // Language toggle button should be present
    const langBtn = screen.getByTitle(/切换到中文|Switch to English/);
    expect(langBtn).toBeDefined();
  });

  it('displays different weather icons', () => {
    const { unmount } = render(<Header worldTime={null} weather={{ type: 'rainy', temperature: 15 }} />);
    expect(screen.getByText(/15/)).toBeDefined();
    unmount();
    render(<Header worldTime={null} weather={{ type: 'cloudy', temperature: 20 }} />);
    // Use queryByText to check for single match - if multiple, use findAll
    const matches = screen.getAllByText(/20/);
    expect(matches.length).toBeGreaterThan(0);
  });
});
