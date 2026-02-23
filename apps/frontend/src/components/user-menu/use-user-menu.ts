import { useState, useEffect } from 'react';
import { logout, changePassword, getInviteCodes, createInviteCode, getMyAgents, createAgent, deleteAgent, deleteInviteCode } from '../../services/api';

export function useUserMenu(t: (key: string) => string) {
  const [user, setUser] = useState<{ email: string; userType: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'agents' | 'invites'>('profile');

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [agents, setAgents] = useState<any[]>([]);
  const [newAgentName, setNewAgentName] = useState('');
  const [agentError, setAgentError] = useState('');
  const [agentLoading, setAgentLoading] = useState(false);

  const [inviteCodes, setInviteCodes] = useState<any[]>([]);
  const [newMaxUses, setNewMaxUses] = useState(5);
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');

  const loadAgents = async () => {
    const r = await getMyAgents();
    if (r.success && r.agents) setAgents(r.agents);
  };
  const loadInviteCodes = async () => {
    const r = await getInviteCodes();
    if (r.success && r.codes) setInviteCodes(r.codes);
  };

  useEffect(() => {
    const userStr = document.cookie.match(/user=([^;]+)/)?.[1];
    if (userStr) {
      try {
        const userData = JSON.parse(decodeURIComponent(userStr));
        setUser(userData);
        if (userData.userType === 'admin') loadInviteCodes();
        loadAgents();
      } catch (e) {
        console.error('Failed to parse user cookie', e);
      }
    }
  }, []);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopySuccess(t('common.success'));
      setTimeout(() => setCopySuccess(''), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword) { setPasswordError(t('ui.fillAllFields')); return; }
    if (newPassword.length < 6) { setPasswordError(t('ui.passwordTooShort')); return; }
    if (newPassword !== confirmPassword) { setPasswordError(t('auth.passwordMismatch')); return; }
    setPasswordLoading(true);
    setPasswordError('');
    setPasswordSuccess('');
    const result = await changePassword(oldPassword, newPassword);
    if (result.success) {
      setPasswordSuccess(t('ui.passwordChanged'));
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else setPasswordError(result.message || t('ui.failedChangePassword'));
    setPasswordLoading(false);
  };

  const handleCreateAgent = async () => {
    if (!newAgentName.trim()) { setAgentError(t('ui.fillAllFields')); return; }
    setAgentLoading(true);
    setAgentError('');
    const result = await createAgent(newAgentName);
    if (result.success) { setNewAgentName(''); loadAgents(); }
    else setAgentError(result.message || t('ui.failedCreateAgent'));
    setAgentLoading(false);
  };

  const handleCreateInviteCode = async () => {
    setInviteLoading(true);
    setInviteError('');
    setInviteSuccess('');
    const result = await createInviteCode(newMaxUses);
    if (result.success) { setInviteSuccess(`Created: ${result.code}`); setNewMaxUses(5); loadInviteCodes(); }
    else setInviteError(result.message || t('ui.failedCreateInvite'));
    setInviteLoading(false);
  };

  const handleDeleteAgent = async (agentId: string) => {
    if (!confirm(t('ui.confirmDeleteAgent'))) return;
    const result = await deleteAgent(agentId);
    if (result.success) loadAgents();
    else setAgentError(result.message || t('ui.failedDeleteAgent'));
  };

  const handleDeleteInviteCode = async (code: string) => {
    if (!confirm(t('ui.confirmDeleteInvite'))) return;
    const result = await deleteInviteCode(code);
    if (result.success) loadInviteCodes();
    else setInviteError(result.message || t('ui.failedDeleteInvite'));
  };

  return {
    user,
    activeTab,
    setActiveTab,
    oldPassword,
    newPassword,
    confirmPassword,
    passwordError,
    passwordSuccess,
    passwordLoading,
    setOldPassword,
    setNewPassword,
    setConfirmPassword,
    agents,
    newAgentName,
    agentError,
    agentLoading,
    setNewAgentName,
    inviteCodes,
    newMaxUses,
    inviteError,
    inviteSuccess,
    inviteLoading,
    copySuccess,
    setNewMaxUses,
    handleCopyCode,
    handleLogout,
    handleChangePassword,
    handleCreateAgent,
    handleCreateInviteCode,
    handleDeleteAgent,
    handleDeleteInviteCode,
  };
}
