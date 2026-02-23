import { Input } from '../common';

interface PasswordFormProps {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
  error: string;
  success: string;
  loading: boolean;
  onOldChange: (v: string) => void;
  onNewChange: (v: string) => void;
  onConfirmChange: (v: string) => void;
  onSubmit: () => void;
  t: (key: string) => string;
}

export function PasswordForm({
  oldPassword, newPassword, confirmPassword, error, success, loading,
  onOldChange, onNewChange, onConfirmChange, onSubmit, t,
}: PasswordFormProps) {
  return (
    <div className="space-y-3">
      <FieldGroup label={t('ui.oldPassword')}>
        <Input type="password" value={oldPassword} onChange={(e) => onOldChange(e.target.value)} placeholder={t('ui.oldPassword')} />
      </FieldGroup>
      <FieldGroup label={t('ui.newPassword')}>
        <Input type="password" value={newPassword} onChange={(e) => onNewChange(e.target.value)} placeholder={t('ui.newPassword')} />
      </FieldGroup>
      <FieldGroup label={t('auth.confirmPassword')}>
        <Input type="password" value={confirmPassword} onChange={(e) => onConfirmChange(e.target.value)} placeholder={t('auth.confirmPassword')} />
      </FieldGroup>
      {error && <Toast type="error">{error}</Toast>}
      {success && <Toast type="success">{success}</Toast>}
      <button onClick={onSubmit} disabled={loading} className="w-full py-2 mt-1 bg-[var(--color-accent)] text-white rounded text-[12px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
        {loading ? t('ui.changingPassword') : t('ui.changePassword')}
      </button>
    </div>
  );
}

function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] mb-0.5 font-medium" style={{ color: 'var(--color-text-muted)' }}>{label}</label>
      {children}
    </div>
  );
}

function Toast({ type, children }: { type: 'error' | 'success'; children: React.ReactNode }) {
  const cls = type === 'error'
    ? 'bg-red-500/10 border-red-500/30 text-red-600'
    : 'bg-green-500/10 border-green-500/30 text-green-600';
  return (
    <div className={`px-2.5 py-1.5 border rounded text-[11px] ${cls}`}>
      {children}
    </div>
  );
}
