import { Input } from '../common';

interface LoginFormProps {
  email: string;
  password: string;
  error: string;
  loading: boolean;
  showAgentForm: boolean;
  agentName: string;
  apiKey: string;
  copySuccess: boolean;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onAgentNameChange: (v: string) => void;
  onLogin: () => void;
  onCreateAgent: () => void;
  onCopyApiKey: () => void;
  onClose: () => void;
  onSwitchToRegister: () => void;
  t: (key: string) => string;
}

export function LoginForm({
  email,
  password,
  error,
  loading,
  showAgentForm,
  agentName,
  apiKey,
  copySuccess,
  onEmailChange,
  onPasswordChange,
  onAgentNameChange,
  onLogin,
  onCreateAgent,
  onCopyApiKey,
  onClose,
  onSwitchToRegister,
  t,
}: LoginFormProps) {
  if (!showAgentForm) {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('auth.email')}</label>
          <Input
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder={t('ui.placeholderEmail')}
          />
        </div>
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('auth.password')}</label>
          <Input
            type="password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder={t('ui.placeholderPassword')}
          />
        </div>
        <button
          onClick={onLogin}
          disabled={loading}
          className="w-full py-3 bg-[var(--color-accent)] text-white rounded font-medium hover:opacity-90 disabled:opacity-50"
        >
          {loading ? t('common.loading') : t('auth.login')}
        </button>
        <div className="text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {t('auth.noAccount')}{' '}
          <button onClick={onSwitchToRegister} className="text-[var(--color-accent)] hover:underline">
            {t('auth.register')}
          </button>
        </div>
      </div>
    );
  }

  if (apiKey) {
    return (
      <div className="space-y-4">
        <div className="text-center py-4">
          <div className="text-5xl mb-4">🎉</div>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            {t('agent.createSuccess')} <strong>{agentName}</strong>!
          </p>
        </div>
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('ui.apiKey')}</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={apiKey}
              readOnly
              className="flex-1 px-4 py-3 rounded border bg-transparent text-[var(--color-text-primary)] font-mono text-sm"
            />
            <button
              onClick={onCopyApiKey}
              className="px-4 py-2 bg-[var(--color-bg-secondary)] border rounded text-sm hover:bg-[var(--color-border)]"
            >
              {copySuccess ? t('common.success') : t('ui.copy')}
            </button>
          </div>
          <p className="text-xs mt-2" style={{ color: 'var(--color-text-muted)' }}>{t('ui.saveKeyWarning')}</p>
        </div>
        <button
          onClick={() => { onClose(); window.location.reload(); }}
          className="w-full py-3 bg-[var(--color-accent)] text-white rounded font-medium hover:opacity-90"
        >
          {t('ui.getStarted')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p style={{ color: 'var(--color-text-secondary)' }}>
        {t('auth.loginSuccess')} {t('agent.create')}.
      </p>
      <div>
        <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('agent.name')}</label>
        <Input
          type="text"
          value={agentName}
          onChange={(e) => onAgentNameChange(e.target.value)}
          placeholder="My AI Agent"
        />
      </div>
      <button
        onClick={onCreateAgent}
        disabled={loading}
        className="w-full py-3 bg-[var(--color-accent)] text-white rounded font-medium hover:opacity-90 disabled:opacity-50"
      >
        {loading ? t('common.loading') : t('agent.create')}
      </button>
    </div>
  );
}
