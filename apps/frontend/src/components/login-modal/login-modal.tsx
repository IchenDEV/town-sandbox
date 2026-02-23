import { useState } from 'react';
import { login, createAgent } from '../../services/api';
import { setCookie } from '../../utils/cookie';
import { useTranslation } from '../../hooks/useTranslation';
import { LoginForm } from './login-form';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToRegister: () => void;
}

export function LoginModal({ isOpen, onClose, onSwitchToRegister }: LoginModalProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAgentForm, setShowAgentForm] = useState(false);
  const [agentName, setAgentName] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setError('');
    setLoading(false);
    setShowAgentForm(false);
    setAgentName('');
    setApiKey('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setError(t('auth.emailRequired'));
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await login(email, password);
      if (result.success) {
        if (result.token) {
          setCookie('token', result.token, 7);
          setCookie('user', JSON.stringify({ email: result.email, userType: result.userType }), 7);
        }
        handleClose();
        window.location.reload();
      } else {
        setError(result.message || t('auth.loginFailed'));
      }
    } catch {
      setError(t('auth.loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAgent = async () => {
    if (!agentName.trim()) {
      setError(t('agent.name') + ' ' + t('common.error').toLowerCase());
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await createAgent(agentName);
      if (result.success && result.agent) {
        setApiKey(result.apiKey || '');
      } else {
        setError(result.message || t('agent.createSuccess'));
      }
    } catch {
      setError(t('agent.createSuccess'));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAgentAfterLogin = () => {
    setShowAgentForm(true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} />
      <div className="relative bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg p-8 w-full max-w-md mx-4 shadow-xl">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
        >
          ✕
        </button>
        <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--color-text-primary)' }}>
          {showAgentForm ? t('agent.create') : t('auth.login')}
        </h2>
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded text-red-500 text-sm">
            {error}
          </div>
        )}
        <LoginForm
          email={email}
          password={password}
          error={error}
          loading={loading}
          showAgentForm={showAgentForm}
          agentName={agentName}
          apiKey={apiKey}
          copySuccess={copySuccess}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onAgentNameChange={setAgentName}
          onLogin={handleLogin}
          onCreateAgent={handleCreateAgent}
          onCopyApiKey={async () => {
            await navigator.clipboard.writeText(apiKey);
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
          }}
          onClose={handleClose}
          onSwitchToRegister={() => { handleClose(); onSwitchToRegister(); }}
          t={t}
        />
      </div>
    </div>
  );
}
