import { useRegister } from '../register/register-hooks';
import { RegisterForm } from '../register/register-form';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

export function RegisterModal({ isOpen, onClose, onSwitchToLogin }: RegisterModalProps) {
  const { state, resetForm, updateState, registerUser, createAgent } = useRegister();

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleCopyApiKey = () => {
    navigator.clipboard.writeText(state.apiKey);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={handleClose}
      />
      <RegisterForm
        state={state}
        onEmailChange={(email) => updateState({ email })}
        onPasswordChange={(password) => updateState({ password })}
        onConfirmPasswordChange={(confirmPassword) => updateState({ confirmPassword })}
        onInviteCodeChange={(inviteCode) => updateState({ inviteCode })}
        onAgentNameChange={(agentName) => updateState({ agentName })}
        onRegister={registerUser}
        onCreateAgent={createAgent}
        onCopyApiKey={handleCopyApiKey}
        onSwitchToLogin={onSwitchToLogin}
        onClose={handleClose}
      />
    </div>
  );
}
