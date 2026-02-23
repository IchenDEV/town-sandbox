import { useEffect, useRef } from 'react';
import useTranslation from '../../hooks/useTranslation';
import { PasswordForm } from './password-form';
import { AgentList } from './agent-list';
import { InviteSection } from './invite-section';
import { useUserMenu } from './use-user-menu';

interface UserMenuProps {
  onClose: () => void;
}

const TAB_KEYS = ['profile', 'agents', 'invites'] as const;

export function UserMenu({ onClose }: UserMenuProps) {
  const { t } = useTranslation();
  const state = useUserMenu(t);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  if (!state.user) return null;

  const tabs: { key: typeof TAB_KEYS[number]; label: string }[] = [
    { key: 'profile', label: t('ui.profile') },
    { key: 'agents', label: t('agent.myAgents') },
    ...(state.user.userType === 'admin' ? [{ key: 'invites' as const, label: t('ui.invites') }] : []),
  ];

  return (
    <div
      ref={panelRef}
      className="absolute right-0 top-full mt-1.5 w-80 bg-[var(--color-bg-primary)] border border-[var(--color-border)] rounded-lg shadow-xl z-50"
    >
      <div className="px-4 py-3 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-white text-sm font-semibold shrink-0">
            {state.user.email[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-medium truncate" style={{ color: 'var(--color-text-primary)' }}>
              {state.user.email}
            </div>
            <div className="text-[11px] leading-tight" style={{ color: 'var(--color-text-muted)' }}>
              {state.user.userType === 'admin' ? t('ui.administrator') : t('ui.user')}
            </div>
          </div>
        </div>
      </div>

      <div className="flex border-b border-[var(--color-border)]">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => state.setActiveTab(key)}
            className={`flex-1 py-2 text-[11px] font-medium tracking-wide transition-colors ${
              state.activeTab === key ? 'border-b-2 border-[var(--color-accent)]' : ''
            }`}
            style={{ color: state.activeTab === key ? 'var(--color-accent)' : 'var(--color-text-muted)' }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="px-4 py-3 max-h-72 overflow-y-auto scrollbar-thin">
        {state.activeTab === 'profile' && (
          <PasswordForm
            oldPassword={state.oldPassword} newPassword={state.newPassword} confirmPassword={state.confirmPassword}
            error={state.passwordError} success={state.passwordSuccess} loading={state.passwordLoading}
            onOldChange={state.setOldPassword} onNewChange={state.setNewPassword} onConfirmChange={state.setConfirmPassword}
            onSubmit={state.handleChangePassword} t={t}
          />
        )}
        {state.activeTab === 'agents' && (
          <AgentList
            agents={state.agents} newAgentName={state.newAgentName} error={state.agentError} loading={state.agentLoading}
            onNewNameChange={state.setNewAgentName} onCreateAgent={state.handleCreateAgent} onDeleteAgent={state.handleDeleteAgent} t={t}
          />
        )}
        {state.activeTab === 'invites' && state.user.userType === 'admin' && (
          <InviteSection
            inviteCodes={state.inviteCodes} newMaxUses={state.newMaxUses} error={state.inviteError}
            success={state.inviteSuccess} loading={state.inviteLoading} copySuccess={state.copySuccess}
            onMaxUsesChange={state.setNewMaxUses} onCreateInvite={state.handleCreateInviteCode}
            onDeleteInvite={state.handleDeleteInviteCode} onCopyCode={state.handleCopyCode} t={t}
          />
        )}
      </div>

      <div className="px-4 py-2 border-t border-[var(--color-border)]">
        <button
          onClick={() => { state.handleLogout(); onClose(); }}
          className="w-full text-left py-1.5 rounded text-[12px] text-[var(--color-accent-red)] hover:opacity-70 transition-opacity"
        >
          {t('auth.logout')}
        </button>
      </div>
    </div>
  );
}
