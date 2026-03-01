import { useState, useEffect } from 'react';
import { RegisterModal } from '../register-modal';
import { LoginModal } from '../login-modal';
import { SetupModal } from '../setup-modal';
import { NavControls } from './nav-controls';
import { getAuth } from '../../utils/cookie';
import { checkNeedsSetup } from '../../services/api';
import useTranslation from '../../hooks/useTranslation';
import type { WorldTime, Weather, WorldEvent } from '../../types';

interface HeaderProps {
  worldTime: WorldTime | null;
  weather: Weather | null;
  events?: WorldEvent[];
}

const weatherIcons: Record<string, string> = {
  sunny: '☀️',
  cloudy: '☁️',
  rainy: '🌧️',
  stormy: '⛈️',
  snowy: '❄️'
};

export function Header({ worldTime, weather, events = [] }: HeaderProps) {
  const { t, language, setLanguage } = useTranslation();
  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [user, setUser] = useState<{ email: string; userType: string } | null>(null);

  useEffect(() => {
    const auth = getAuth();
    if (auth.user) {
      setUser(auth.user);
    } else {
      checkNeedsSetup().then((needs) => {
        if (needs) {
          setNeedsSetup(true);
          setShowSetup(true);
        }
      });
    }
  }, []);

  const now = new Date();
  const dayNumber = now.getDate();
  const dayName = now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
  const monthName = now.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
  const year = now.getFullYear();

  const timeStr = worldTime
    ? `${String(worldTime.hour).padStart(2, '0')}:${String(worldTime.minute).padStart(2, '0')}`
    : '--:--';

  const weatherStr = weather
    ? `${weatherIcons[weather.type] || ''} ${weather.temperature?.toFixed(0) || '--'}°`
    : '--';

  const eventColors: Record<string, string> = {
    festival: 'var(--color-accent)',
    economic: '#eab308',
    social: '#8b5cf6',
    emergency: '#ef4444',
    weather: '#3b82f6'
  };

  return (
    <>
      {events.length > 0 && (
        <div className="px-10 py-2 text-center text-sm font-medium" style={{ backgroundColor: 'var(--color-accent)', color: 'white' }}>
          {events.map(e => (
            <span key={e.id} className="mx-2">
              {e.type === 'festival' ? '🎉' : e.type === 'economic' ? '💰' : e.type === 'social' ? '👥' : e.type === 'emergency' ? '⚠️' : '🌤️'} {e.notification || e.name}
            </span>
          ))}
        </div>
      )}
      <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-6 px-10 py-6 border-b" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-primary)' }}>
        <div className="flex items-start gap-3">
          <span className="font-serif text-[84px] leading-[0.85] -mt-2" style={{ color: 'var(--color-text-primary)' }}>{dayNumber}</span>
          <div className="flex flex-col gap-0.5 pt-2">
            <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--color-text-muted)' }}>{dayName},</span>
            <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--color-text-muted)' }}>{monthName}, {year}</span>
          </div>
        </div>
        <div className="text-center">
          <h1 className="font-serif text-[42px] font-bold tracking-wider uppercase" style={{ color: 'var(--color-text-primary)', letterSpacing: '2px' }}>Town Sandbox</h1>
          <p className="text-[10px] uppercase tracking-[4px] mt-1.5" style={{ color: 'var(--color-text-muted)' }}>{t('ui.subtitle')}</p>
        </div>
        <NavControls
          user={user}
          needsSetup={needsSetup}
          showUserMenu={showUserMenu}
          timeStr={timeStr}
          weatherStr={weatherStr}
          language={language}
          onToggleUserMenu={() => setShowUserMenu(!showUserMenu)}
          onCloseUserMenu={() => setShowUserMenu(false)}
          onShowSetup={() => setShowSetup(true)}
          onShowLogin={() => setShowLogin(true)}
          onShowRegister={() => setShowRegister(true)}
          setLanguage={setLanguage}
          t={t}
        />
      </header>
      <SetupModal isOpen={showSetup} onComplete={() => { setShowSetup(false); setNeedsSetup(false); }} />
      <RegisterModal isOpen={showRegister} onClose={() => setShowRegister(false)} onSwitchToLogin={() => { setShowRegister(false); setShowLogin(true); }} />
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} onSwitchToRegister={() => { setShowLogin(false); setShowRegister(true); }} />
    </>
  );
}
