import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useRegister } from '../../../src/components/register/register-hooks';

vi.mock('../../../src/services/api', () => ({
  register: vi.fn(),
  createAgent: vi.fn(),
}));

import { register, createAgent } from '../../../src/services/api';

describe('useRegister (current flow)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts at register step', () => {
    const { result } = renderHook(() => useRegister());
    expect(result.current.state.step).toBe('register');
  });

  it('validates email before register', async () => {
    const { result } = renderHook(() => useRegister());

    await act(async () => {
      await result.current.registerUser();
    });

    expect(result.current.state.error).toBe('Please enter your email');
    expect(register).not.toHaveBeenCalled();
  });

  it('moves to create-agent after successful register', async () => {
    (register as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ success: true, token: 't1' });

    const { result } = renderHook(() => useRegister());

    act(() => {
      result.current.updateState({
        email: 'test@example.com',
        password: 'password123',
        confirmPassword: 'password123',
        inviteCode: 'INV-1',
      });
    });

    await act(async () => {
      await result.current.registerUser();
    });

    expect(register).toHaveBeenCalledWith('test@example.com', 'password123', 'INV-1');
    expect(result.current.state.step).toBe('create-agent');
  });

  it('validates agent name before createAgent', async () => {
    const { result } = renderHook(() => useRegister());

    act(() => {
      result.current.updateState({ step: 'create-agent', agentName: '   ' });
    });

    await act(async () => {
      await result.current.createAgent();
    });

    expect(result.current.state.error).toBe('Please enter an agent name');
    expect(createAgent).not.toHaveBeenCalled();
  });

  it('moves to success and stores apiKey after successful createAgent', async () => {
    (createAgent as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      success: true,
      agent: { id: 'a1', name: 'Alpha' },
      apiKey: 'k-1',
    });

    const { result } = renderHook(() => useRegister());

    act(() => {
      result.current.updateState({ step: 'create-agent', agentName: 'Alpha' });
    });

    await act(async () => {
      await result.current.createAgent();
    });

    expect(createAgent).toHaveBeenCalledWith('Alpha');
    expect(result.current.state.step).toBe('success');
    expect(result.current.state.apiKey).toBe('k-1');
  });

  it('resetForm returns to initial state', async () => {
    const { result } = renderHook(() => useRegister());

    act(() => {
      result.current.updateState({ step: 'create-agent', email: 'x@y.com', error: 'oops' });
      result.current.resetForm();
    });

    await waitFor(() => {
      expect(result.current.state.step).toBe('register');
      expect(result.current.state.email).toBe('');
      expect(result.current.state.error).toBe('');
    });
  });
});
