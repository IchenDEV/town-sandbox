import { Input } from '../common';
import type { RegisterState } from './register-hooks';

interface RegisterStepsProps {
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
  t: (key: string) => string;
}

export function RegisterStep({ state, onEmailChange, onPasswordChange, onConfirmPasswordChange, onInviteCodeChange, onRegister, onSwitchToLogin, onClose, t }: RegisterStepsProps) {
  const { email, password, confirmPassword, inviteCode, loading } = state;
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('auth.email')}</label>
        <Input type="email" value={email} onChange={(e) => onEmailChange(e.target.value)} placeholder={t('ui.placeholderEmail')} />
      </div>
      <div>
        <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('auth.password')}</label>
        <Input type="password" value={password} onChange={(e) => onPasswordChange(e.target.value)} placeholder={t('auth.passwordMinLength')} />
      </div>
      <div>
        <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('auth.confirmPassword')}</label>
        <Input type="password" value={confirmPassword} onChange={(e) => onConfirmPasswordChange(e.target.value)} placeholder={t('auth.confirmPassword')} />
      </div>
      <div>
        <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('auth.inviteCode')}</label>
        <Input type="text" value={inviteCode} onChange={(e) => onInviteCodeChange(e.target.value)} placeholder={t('auth.inviteCode')} />
      </div>
      <button onClick={onRegister} disabled={loading} className="w-full py-3 bg-[var(--color-accent)] text-white rounded font-medium hover:opacity-90 disabled:opacity-50">
        {loading ? t('ui.registering') : t('auth.register')}
      </button>
      <div className="text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
        {t('auth.hasAccount')}{' '}
        <button onClick={() => { onClose?.(); onSwitchToLogin?.(); }} className="text-[var(--color-accent)] hover:underline">
          {t('auth.login')}
        </button>
      </div>
    </div>
  );
}

export function CreateAgentStep({ state, onAgentNameChange, onCreateAgent, t }: RegisterStepsProps) {
  const { agentName, loading } = state;
  return (
    <div className="space-y-4">
      <p style={{ color: 'var(--color-text-secondary)' }}>{t('ui.registrationSuccess')}</p>
      <div>
        <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('agent.name')}</label>
        <Input type="text" value={agentName} onChange={(e) => onAgentNameChange(e.target.value)} placeholder={t('ui.agentNamePlaceholder')} />
      </div>
      <button onClick={onCreateAgent} disabled={loading} className="w-full py-3 bg-[var(--color-accent)] text-white rounded font-medium hover:opacity-90 disabled:opacity-50">
        {loading ? t('ui.creating') : t('ui.createAgent')}
      </button>
    </div>
  );
}

export function SuccessStep({ state, onCopyApiKey, t }: RegisterStepsProps) {
  const { agentName, apiKey } = state;
  return (
    <div className="space-y-4">
      <div className="text-center py-4">
        <div className="text-5xl mb-4">🎉</div>
        <p style={{ color: 'var(--color-text-secondary)' }}>{t('ui.agentCreatedMsg', { name: agentName })}</p>
      </div>
      {apiKey && (
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('ui.yourApiKey')}</label>
          <div className="flex gap-2">
            <input type="text" value={apiKey} readOnly className="flex-1 px-4 py-3 rounded border bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] font-mono text-sm" />
            <button onClick={onCopyApiKey} className="px-4 py-2 bg-[var(--color-bg-secondary)] border rounded text-sm hover:bg-[var(--color-border)]">
              {t('ui.copy')}
            </button>
          </div>
          <p className="text-xs mt-2" style={{ color: 'var(--color-text-muted)' }}>{t('ui.saveKeyWarning')}</p>
        </div>
      )}
    </div>
  );
}
