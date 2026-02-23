import { useState } from 'react';
import { register, createAgent } from '../../services/api';
import { setCookie } from '../../utils/cookie';

export type Step = 'register' | 'create-agent' | 'success';

export interface RegisterState {
  step: Step;
  email: string;
  password: string;
  confirmPassword: string;
  inviteCode: string;
  agentName: string;
  apiKey: string;
  error: string;
  loading: boolean;
}

export const initialRegisterState: RegisterState = {
  step: 'register',
  email: '',
  password: '',
  confirmPassword: '',
  inviteCode: '',
  agentName: '',
  apiKey: '',
  error: '',
  loading: false,
};

export function useRegister() {
  const [state, setState] = useState<RegisterState>(initialRegisterState);

  const resetForm = () => {
    setState(initialRegisterState);
  };

  const setError = (error: string) => {
    setState((prev) => ({ ...prev, error }));
  };

  const setLoading = (loading: boolean) => {
    setState((prev) => ({ ...prev, loading }));
  };

  const updateState = (updates: Partial<RegisterState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const registerUser = async () => {
    const { password, confirmPassword, email, inviteCode } = state;
    if (!email) {
      setError('Please enter your email');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email');
      return;
    }
    if (!password) {
      setError('Please enter a password');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!inviteCode) {
      setError('Please enter the invite code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await register(email, password, inviteCode);
      if (result.success) {
        if (result.token) {
          setCookie('token', result.token, 7);
          setCookie('user', JSON.stringify({ email, userType: result.userType }), 7);
        }
        updateState({ step: 'create-agent' });
      } else {
        setError(result.message || 'Registration failed');
      }
    } catch (err) {
      setError('Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const createAgentFn = async () => {
    const { agentName } = state;
    if (!agentName.trim()) {
      setError('Please enter an agent name');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await createAgent(agentName);
      if (result.success && result.agent) {
        updateState({ apiKey: result.apiKey || '', step: 'success' });
      } else {
        setError(result.message || 'Failed to create agent');
      }
    } catch (err) {
      setError('Failed to create agent. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return {
    state,
    resetForm,
    updateState,
    registerUser,
    createAgent: createAgentFn,
  };
}
