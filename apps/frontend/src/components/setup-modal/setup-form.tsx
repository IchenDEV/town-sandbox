import { Input } from '../common';

interface SetupFormProps {
  email: string;
  password: string;
  confirmPassword: string;
  error: string;
  loading: boolean;
  setupDone: boolean;
  inviteCode: string;
  copySuccess: boolean;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onConfirmPasswordChange: (v: string) => void;
  onSetup: () => void;
  onCopyCode: () => void;
  onComplete: () => void;
  t: (key: string) => string;
}

export function SetupForm({
  email,
  password,
  confirmPassword,
  error,
  loading,
  setupDone,
  inviteCode,
  copySuccess,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onSetup,
  onCopyCode,
  onComplete,
  t,
}: SetupFormProps) {
  if (!setupDone) {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('auth.email')}</label>
          <Input type="email" value={email} onChange={(e) => onEmailChange(e.target.value)} placeholder="admin@example.com" />
        </div>
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('auth.password')}</label>
          <Input type="password" value={password} onChange={(e) => onPasswordChange(e.target.value)} placeholder={t('auth.passwordMinLength')} />
        </div>
        <div>
          <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('auth.confirmPassword')}</label>
          <Input type="password" value={confirmPassword} onChange={(e) => onConfirmPasswordChange(e.target.value)} placeholder={t('auth.confirmPassword')} />
        </div>
        <button onClick={onSetup} disabled={loading} className="w-full py-3 bg-[var(--color-accent)] text-white rounded font-medium hover:opacity-90 disabled:opacity-50">
          {loading ? t('ui.settingUp') : t('ui.createAdminAccount')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{t('ui.adminCreated')}</p>
      <div>
        <label className="block text-sm mb-2" style={{ color: 'var(--color-text-secondary)' }}>{t('auth.inviteCode')}</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={inviteCode}
            readOnly
            className="flex-1 px-4 py-3 rounded border bg-transparent text-[var(--color-text-primary)] font-mono text-sm"
          />
          <button
            onClick={onCopyCode}
            className="px-4 py-2 bg-[var(--color-bg-secondary)] border rounded text-sm hover:bg-[var(--color-border)]"
          >
            {copySuccess ? t('common.success') : t('ui.copy')}
          </button>
        </div>
        <p className="text-xs mt-2" style={{ color: 'var(--color-text-muted)' }}>{t('ui.saveInviteCode')}</p>
      </div>
      <button
        onClick={() => { onComplete(); window.location.reload(); }}
        className="w-full py-3 bg-[var(--color-accent)] text-white rounded font-medium hover:opacity-90"
      >
        {t('ui.getStarted')}
      </button>
    </div>
  );
}
