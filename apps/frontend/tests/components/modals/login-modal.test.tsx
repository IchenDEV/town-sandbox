import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LoginModal } from '../../../src/components/login-modal/login-modal';

vi.mock('../../../src/services/api', () => ({
  login: vi.fn(),
  createAgent: vi.fn(),
}));

import { login } from '../../../src/services/api';

describe('LoginModal (current flow)', () => {
  const onClose = vi.fn();
  const onSwitchToRegister = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when closed', () => {
    render(<LoginModal isOpen={false} onClose={onClose} onSwitchToRegister={onSwitchToRegister} />);
    expect(screen.queryByRole('heading', { name: 'auth.login' })).not.toBeInTheDocument();
  });

  it('shows validation error when email/password missing', async () => {
    render(<LoginModal isOpen={true} onClose={onClose} onSwitchToRegister={onSwitchToRegister} />);
    fireEvent.click(screen.getByRole('button', { name: 'auth.login' }));

    await waitFor(() => {
      expect(screen.getByText('auth.emailRequired')).toBeInTheDocument();
    });
  });

  it('calls login and closes on successful login', async () => {
    (login as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      success: true,
      token: 't1',
      email: 'u@example.com',
      userType: 'user',
    });

    render(<LoginModal isOpen={true} onClose={onClose} onSwitchToRegister={onSwitchToRegister} />);

    fireEvent.change(screen.getByPlaceholderText('ui.placeholderEmail'), { target: { value: 'u@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('ui.placeholderPassword'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: 'auth.login' }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith('u@example.com', 'password123');
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('shows backend error when login fails', async () => {
    (login as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ success: false, message: 'Invalid credentials' });

    render(<LoginModal isOpen={true} onClose={onClose} onSwitchToRegister={onSwitchToRegister} />);

    fireEvent.change(screen.getByPlaceholderText('ui.placeholderEmail'), { target: { value: 'u@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('ui.placeholderPassword'), { target: { value: 'bad' } });
    fireEvent.click(screen.getByRole('button', { name: 'auth.login' }));

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });

  it('switches to register on register link click', () => {
    render(<LoginModal isOpen={true} onClose={onClose} onSwitchToRegister={onSwitchToRegister} />);

    fireEvent.click(screen.getByRole('button', { name: 'auth.register' }));

    expect(onClose).toHaveBeenCalled();
    expect(onSwitchToRegister).toHaveBeenCalled();
  });
});
