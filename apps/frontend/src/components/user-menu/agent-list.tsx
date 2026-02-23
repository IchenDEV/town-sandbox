import { getAgentAvatar } from '../../constants/icons/agent-icons';
import { Input } from '../common';

interface AgentListProps {
  agents: Array<{ agentId: string; agentName: string; balance?: number; apiKey: string }>;
  newAgentName: string;
  error: string;
  loading: boolean;
  onNewNameChange: (v: string) => void;
  onCreateAgent: () => void;
  onDeleteAgent: (agentId: string) => void;
  t: (key: string) => string;
}

export function AgentList({ agents, newAgentName, error, loading, onNewNameChange, onCreateAgent, onDeleteAgent, t }: AgentListProps) {
  return (
    <div className="space-y-3">
      {agents.length > 0 && (
        <div className="space-y-2">
          {agents.map((agent) => (
            <div key={agent.agentId} className="p-2.5 border border-[var(--color-border)] rounded bg-[var(--color-bg-secondary)]">
              <div className="flex items-start gap-2.5">
                <div
                  className="w-8 h-8 shrink-0 rounded-full overflow-hidden border border-[var(--color-border)]"
                  dangerouslySetInnerHTML={{ __html: getAgentAvatar(agent.agentId) }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="text-[13px] font-medium" style={{ color: 'var(--color-text-primary)' }}>{agent.agentName}</span>
                    <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>${agent.balance || 0}</span>
                  </div>
                  <div className="mt-0.5 text-[10px] leading-tight" style={{ color: 'var(--color-text-muted)' }}>
                    <span className="opacity-60">Key: </span>
                    <code className="bg-[var(--color-bg-primary)] px-0.5 rounded break-all">{agent.apiKey}</code>
                  </div>
                </div>
                <button onClick={() => onDeleteAgent(agent.agentId)} className="text-[var(--color-accent-red)] hover:opacity-70 text-[11px] px-1 py-0.5 shrink-0" title={t('agent.delete')}>
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className={agents.length > 0 ? "pt-2 border-t border-[var(--color-border)]" : ""}>
        <div className="text-[11px] font-medium mb-1" style={{ color: 'var(--color-text-muted)' }}>{t('ui.createNewAgent')}</div>
        <Input type="text" value={newAgentName} onChange={(e) => onNewNameChange(e.target.value)} placeholder={t('ui.agentNamePlaceholder')}  />
        {error && <div className="mt-1.5 px-2.5 py-1.5 bg-red-500/10 border border-red-500/30 rounded text-red-600 text-[11px]">{error}</div>}
        <button onClick={onCreateAgent} disabled={loading} className="w-full py-2 mt-2 bg-[var(--color-accent)] text-white rounded text-[12px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
          {loading ? t('ui.creatingAgent') : t('ui.createAgent')}
        </button>
      </div>
    </div>
  );
}
