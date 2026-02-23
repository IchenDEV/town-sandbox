import { UserMenu } from '../user-menu/user-menu';

interface NavControlsProps {
  user: { email: string; userType: string } | null;
  needsSetup: boolean;
  showUserMenu: boolean;
  timeStr: string;
  weatherStr: string;
  language: string;
  onToggleUserMenu: () => void;
  onCloseUserMenu: () => void;
  onShowSetup: () => void;
  onShowLogin: () => void;
  onShowRegister: () => void;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
}

export function NavControls({
  user,
  needsSetup,
  showUserMenu,
  timeStr,
  weatherStr,
  language,
  onToggleUserMenu,
  onCloseUserMenu,
  onShowSetup,
  onShowLogin,
  onShowRegister,
  setLanguage,
  t,
}: NavControlsProps) {
  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
        <span className="font-mono" style={{ color: 'var(--color-text-primary)' }}>{timeStr}</span>
        <span>{weatherStr}</span>
        <button
          onClick={() => setLanguage(language === 'en' ? 'zh' : 'en')}
          className="w-8 py-0.5 text-[10px] font-bold tracking-wide border rounded transition-colors cursor-pointer hover:bg-[var(--color-bg-secondary)]"
          style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
          title={language === 'en' ? '切换到中文' : 'Switch to English'}
        >
          {language === 'en' ? '中' : 'EN'}
        </button>
      </div>
      <div className="flex items-center gap-3 relative">
        {user ? (
          <>
            <button
              onClick={onToggleUserMenu}
              className="flex items-center gap-2 px-3 py-1 rounded border hover:bg-[var(--color-bg-secondary)]"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
            >
              <span className="w-6 h-6 rounded-full bg-[var(--color-accent)] flex items-center justify-center text-white text-xs font-bold">
                {user.email[0].toUpperCase()}
              </span>
              <span className="text-xs">{user.email.split('@')[0]}</span>
            </button>
            {showUserMenu && <UserMenu onClose={onCloseUserMenu} />}
          </>
        ) : needsSetup ? (
          <button
            onClick={onShowSetup}
            className="px-2 py-0.5 text-[10px] uppercase tracking-widest transition-colors cursor-pointer hover:underline"
            style={{ color: 'var(--color-accent)' }}
          >
            {t('auth.setup')}
          </button>
        ) : (
          <>
            <button
              onClick={onShowLogin}
              className="px-2 py-0.5 text-[10px] uppercase tracking-widest transition-colors cursor-pointer hover:underline"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {t('auth.login')}
            </button>
            <button
              onClick={onShowRegister}
              className="px-2 py-0.5 pr-0 text-[10px] uppercase tracking-widest transition-colors cursor-pointer hover:underline"
              style={{ color: 'var(--color-accent)' }}
            >
              {t('auth.register')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
