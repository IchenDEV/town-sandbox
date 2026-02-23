import { Input } from '../common';

interface InviteSectionProps {
  inviteCodes: Array<{ id: string; code: string; usedCount: number; maxUses: number }>;
  newMaxUses: number;
  error: string;
  success: string;
  loading: boolean;
  copySuccess: string;
  onMaxUsesChange: (v: number) => void;
  onCreateInvite: () => void;
  onDeleteInvite: (code: string) => void;
  onCopyCode: (code: string) => void;
  t: (key: string) => string;
}

export function InviteSection({
  inviteCodes, newMaxUses, error, success, loading, copySuccess,
  onMaxUsesChange, onCreateInvite, onDeleteInvite, onCopyCode, t,
}: InviteSectionProps) {
  return (
    <div className="space-y-2.5">
      {inviteCodes.map((code) => (
        <div key={code.id} className="flex items-center gap-2 px-2.5 py-2 border border-dashed border-[var(--color-border)] rounded bg-[var(--color-bg-tertiary)]/40">
          <code className="flex-1 min-w-0 font-mono text-[12px] truncate" style={{ color: 'var(--color-text-primary)' }}>
            {code.code}
          </code>
          <button
            onClick={() => onCopyCode(code.code)}
            className="text-[11px] px-1.5 py-0.5 rounded hover:bg-[var(--color-bg-tertiary)] transition-colors shrink-0"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {t('ui.copy')}
          </button>
          <span className="text-[11px] tabular-nums shrink-0" style={{ color: 'var(--color-text-muted)' }}>
            {code.usedCount}/{code.maxUses}
          </span>
          <button onClick={() => onDeleteInvite(code.code)} className="text-[var(--color-accent-red)] hover:opacity-70 text-[11px] px-0.5 shrink-0">✕</button>
        </div>
      ))}
      {copySuccess && <div className="px-2.5 py-1.5 bg-green-500/10 border border-green-500/30 rounded text-green-600 text-[11px]">{copySuccess}</div>}

      <div className={inviteCodes.length > 0 ? "pt-2 border-t border-[var(--color-border)]" : ""}>
        <div className="text-[11px] font-medium mb-1" style={{ color: 'var(--color-text-muted)' }}>{t('ui.createNewInvite')}</div>
        <Input type="number" value={newMaxUses} onChange={(e) => onMaxUsesChange(parseInt(e.target.value) || 5)} placeholder={t('ui.maxUses')} min={1} max={100}  />
        {error && <div className="mt-1.5 px-2.5 py-1.5 bg-red-500/10 border border-red-500/30 rounded text-red-600 text-[11px]">{error}</div>}
        {success && <div className="mt-1.5 px-2.5 py-1.5 bg-green-500/10 border border-green-500/30 rounded text-green-600 text-[11px]">{success}</div>}
        <button onClick={onCreateInvite} disabled={loading} className="w-full py-2 mt-2 bg-[var(--color-accent)] text-white rounded text-[12px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
          {loading ? t('ui.creatingInvite') : t('ui.createInviteCode')}
        </button>
      </div>
    </div>
  );
}
