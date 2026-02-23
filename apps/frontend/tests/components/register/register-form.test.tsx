import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RegisterForm } from '../../../src/components/register/register-form';
import { initialRegisterState, RegisterState } from '../../../src/components/register/register-hooks';

function makeProps(state: RegisterState) {
  return {
    state,
    onEmailChange: vi.fn(),
    onPasswordChange: vi.fn(),
    onConfirmPasswordChange: vi.fn(),
    onInviteCodeChange: vi.fn(),
    onAgentNameChange: vi.fn(),
    onRegister: vi.fn(),
    onCreateAgent: vi.fn(),
    onCopyApiKey: vi.fn(),
    onSwitchToLogin: vi.fn(),
    onClose: vi.fn(),
  };
}

describe('RegisterForm (current flow)', () => {
  it('renders register step and triggers callbacks', () => {
    const props = makeProps(initialRegisterState);
    render(<RegisterForm {...props} />);

    fireEvent.change(screen.getByPlaceholderText('ui.placeholderEmail'), { target: { value: 'u@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('auth.passwordMinLength'), { target: { value: 'password123' } });
    fireEvent.change(screen.getByPlaceholderText('auth.confirmPassword'), { target: { value: 'password123' } });
    fireEvent.change(screen.getByPlaceholderText('auth.inviteCode'), { target: { value: 'INV-1' } });
    fireEvent.click(screen.getByRole('button', { name: 'auth.register' }));

    expect(props.onEmailChange).toHaveBeenCalledWith('u@example.com');
    expect(props.onPasswordChange).toHaveBeenCalledWith('password123');
    expect(props.onConfirmPasswordChange).toHaveBeenCalledWith('password123');
    expect(props.onInviteCodeChange).toHaveBeenCalledWith('INV-1');
    expect(props.onRegister).toHaveBeenCalled();
  });

  it('renders create-agent step', () => {
    const state: RegisterState = { ...initialRegisterState, step: 'create-agent' };
    const props = makeProps(state);
    render(<RegisterForm {...props} />);

    fireEvent.change(screen.getByPlaceholderText('ui.agentNamePlaceholder'), { target: { value: 'Alpha' } });
    fireEvent.click(screen.getByRole('button', { name: 'ui.createAgent' }));

    expect(props.onAgentNameChange).toHaveBeenCalledWith('Alpha');
    expect(props.onCreateAgent).toHaveBeenCalled();
  });

  it('renders success step with api key', () => {
    const state: RegisterState = {
      ...initialRegisterState,
      step: 'success',
      agentName: 'Alpha',
      apiKey: 'k-1',
    };
    const props = makeProps(state);
    render(<RegisterForm {...props} />);

    expect(screen.getByText('ui.registrationComplete')).toBeInTheDocument();
    expect(screen.getByDisplayValue('k-1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ui.copy' }));
    expect(props.onCopyApiKey).toHaveBeenCalled();
  });

  it('shows error banner', () => {
    const props = makeProps({ ...initialRegisterState, error: 'Bad request' });
    render(<RegisterForm {...props} />);
    expect(screen.getByText('Bad request')).toBeInTheDocument();
  });
});
