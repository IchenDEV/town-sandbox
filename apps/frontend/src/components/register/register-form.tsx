import { RegisterState } from './register-hooks';
import useTranslation from '../../hooks/useTranslation';
import { RegisterStep, CreateAgentStep, SuccessStep } from './register-steps';

interface RegisterFormProps {
  state: RegisterState;
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  onConfirmPasswordChange: (confirmPassword: string) => void;
  onInviteCodeChange: (inviteCode: string) => void;
  onAgentNameChange: (agentName: string) => void;
  onRegister: () => void;
  onCreateAgent: () => void;
  onCopyApiKey: () => void;
  onSwitchToLogin?: () => void;
  onClose?: () => void;
}

export function RegisterForm({
  state,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onInviteCodeChange,
  onAgentNameChange,
  onRegister,
  onCreateAgent,
  onCopyApiKey,
  onSwitchToLogin,
  onClose,
}: RegisterFormProps) {
  const { t } = useTranslation();
  const { step, error } = state;

  const getTitle = () => {
    switch (step) {
      case 'register': return t('auth.register');
      case 'create-agent': return t('ui.createFirstAgent');
      case 'success': return t('ui.registrationComplete');
    }
  };

  const stepProps = {
    state,
    onEmailChange,
    onPasswordChange,
    onConfirmPasswordChange,
    onInviteCodeChange,
    onAgentNameChange,
    onRegister,
    onCreateAgent,
    onCopyApiKey,
    onSwitchToLogin,
    onClose,
    t,
  };

  return (
    <div className="relative bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg p-8 w-full max-w-md mx-4 shadow-xl">
      <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--color-text-primary)' }}>{getTitle()}</h2>
      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded text-red-500 text-sm">{error}</div>
      )}
      {step === 'register' && <RegisterStep {...stepProps} />}
      {step === 'create-agent' && <CreateAgentStep {...stepProps} />}
      {step === 'success' && <SuccessStep {...stepProps} />}
    </div>
  );
}
