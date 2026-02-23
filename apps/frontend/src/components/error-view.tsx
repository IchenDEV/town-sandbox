import useTranslation from '../hooks/useTranslation';

interface ErrorViewProps {
  error: string;
}

export function ErrorView({ error }: ErrorViewProps) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-[var(--color-bg-primary)] gap-6">
      <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-60">
        <circle cx="60" cy="30" r="16" stroke="currentColor" strokeWidth="3" className="text-[var(--color-text-muted)]" />
        <path d="M40 50 L60 70 L80 50" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--color-text-muted)]" />
        <path d="M30 95 L45 70 L60 70" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--color-text-muted)]" />
        <path d="M90 95 L75 70 L60 70" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--color-text-muted)]" />
        <path d="M85 45 C95 50, 100 60, 95 70" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-[var(--color-text-muted)]" />
      </svg>
      <div className="text-center">
        <p className="text-xl mb-2" style={{ color: 'var(--color-text-primary)' }}>{t('common.error')}!</p>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{error}</p>
        <p className="text-xs mt-4" style={{ color: 'var(--color-text-muted)' }}>{t('ui.serverOptimizing')}</p>
      </div>
    </div>
  );
}
