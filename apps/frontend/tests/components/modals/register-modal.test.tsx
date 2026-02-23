import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RegisterModal } from '../../../src/components/register-modal/register-modal';

vi.mock('../../../src/services/api', () => ({
  register: vi.fn(),
  createAgent: vi.fn(),
}));

import { register, createAgent } from '../../../src/services/api';

Object.defineProperty(navigator, 'clipboard', {
  value: {
    writeText: vi.fn().mockResolvedValue(undefined),
  },
  writable: true,
});

describe('RegisterModal (current flow)', () => {
  const onClose = vi.fn();
  const onSwitchToLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when closed', () => {
    render(<RegisterModal isOpen={false} onClose={onClose} onSwitchToLogin={onSwitchToLogin} />);
    expect(screen.queryByText('auth.register')).not.toBeInTheDocument();
  });

  it('renders register form when open', () => {
    render(<RegisterModal isOpen={true} onClose={onClose} onSwitchToLogin={onSwitchToLogin} />);
    expect(screen.getByRole('heading', { name: 'auth.register' })).toBeInTheDocument();
  });

  it('calls onClose when backdrop clicked', () => {
    const { container } = render(<RegisterModal isOpen={true} onClose={onClose} onSwitchToLogin={onSwitchToLogin} />);
    const backdrop = container.querySelector('.bg-black\\/50');
    expect(backdrop).toBeTruthy();
    fireEvent.click(backdrop!);
    expect(onClose).toHaveBeenCalled();
  });

  it('completes register -> create-agent -> success flow', async () => {
    (register as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ success: true, token: 't1', userType: 'user' });
    (createAgent as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      success: true,
      agent: { id: 'a1', name: 'Alpha' },
      apiKey: 'k-1',
    });

    render(<RegisterModal isOpen={true} onClose={onClose} onSwitchToLogin={onSwitchToLogin} />);

    fireEvent.change(screen.getByPlaceholderText('ui.placeholderEmail'), { target: { value: 'u@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('auth.passwordMinLength'), { target: { value: 'password123' } });
    fireEvent.change(screen.getByPlaceholderText('auth.confirmPassword'), { target: { value: 'password123' } });
    fireEvent.change(screen.getByPlaceholderText('auth.inviteCode'), { target: { value: 'INV-1' } });
    fireEvent.click(screen.getByRole('button', { name: 'auth.register' }));

    await waitFor(() => {
      expect(screen.getByText('ui.createFirstAgent')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('ui.agentNamePlaceholder'), { target: { value: 'Alpha' } });
    fireEvent.click(screen.getByRole('button', { name: 'ui.createAgent' }));

    await waitFor(() => {
      expect(screen.getByText('ui.registrationComplete')).toBeInTheDocument();
      expect(screen.getByDisplayValue('k-1')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'ui.copy' }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('k-1');
  });
});
