import { useState } from 'react';
import { setupAdmin } from '../../services/api';
import { setCookie } from '../../utils/cookie';
import useTranslation from '../../hooks/useTranslation';
import { SetupForm } from './setup-form';

interface SetupModalProps {
  isOpen: boolean;
  onComplete: () => void;
}

export function SetupModal({ isOpen, onComplete }: SetupModalProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [setupDone, setSetupDone] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const handleClose = () => {
    if (setupDone) onComplete();
  };

  const handleSetup = async () => {
    if (!email || !password) {
      setError(t('ui.fillAllFields'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    if (password.length < 6) {
      setError(t('auth.passwordMinLength'));
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await setupAdmin(email, password);
      if (result.success && result.token) {
        setCookie('token', result.token, 7);
        setCookie('user', JSON.stringify({ email: result.email, userType: result.userType }), 7);
        setInviteCode(result.inviteCode || '');
        setSetupDone(true);
      } else {
        setError(result.message || t('ui.setupFailed'));
      }
    } catch {
      setError(t('ui.setupFailed'));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={handleClose}>
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg p-8 w-full max-w-md mx-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>
          {setupDone ? t('ui.setupComplete') : t('auth.setupTitle')}
        </h2>
        {!setupDone && (
          <p className="text-sm mb-6" style={{ color: 'var(--color-text-muted)' }}>{t('ui.firstTimeSetup')}</p>
        )}
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded text-red-500 text-sm">{error}</div>
        )}
        <SetupForm
          email={email}
          password={password}
          confirmPassword={confirmPassword}
          error={error}
          loading={loading}
          setupDone={setupDone}
          inviteCode={inviteCode}
          copySuccess={copySuccess}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onConfirmPasswordChange={setConfirmPassword}
          onSetup={handleSetup}
          onCopyCode={async () => {
            await navigator.clipboard.writeText(inviteCode);
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
          }}
          onComplete={onComplete}
          t={t}
        />
      </div>
    </div>
  );
}
