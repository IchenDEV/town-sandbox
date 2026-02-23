import { useState } from 'react';
import { ActivityLogPanel } from './activity-log';
import { ConversationPanel } from './conversation-panel';
import useTranslation from '../../hooks/useTranslation';
import type { ActivityLog, Location, Message } from '../../types';

interface RightPanelProps {
  activityLogs: ActivityLog[];
  locations: Location[];
  messages?: Message[];
}

type TabId = 'dispatches' | 'conversations';

export function RightPanel({ activityLogs, locations, messages = [] }: RightPanelProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>('dispatches');

  const tabs = [
    { id: 'dispatches' as const, label: t('social.dispatches').toUpperCase() },
    { id: 'conversations' as const, label: t('social.conversations').toUpperCase() },
  ];

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Tab bar */}
      <div className="flex border-b mb-1" style={{ borderColor: 'var(--color-border)' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex-1 pb-2.5 text-[11px] font-bold tracking-wider uppercase transition-colors"
            style={{
              color: activeTab === tab.id ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
              borderBottom: activeTab === tab.id ? '2px solid var(--color-text-primary)' : '2px solid transparent',
              marginBottom: '-1px',
              background: 'none',
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === 'dispatches' ? (
          <ActivityLogPanel activityLogs={activityLogs} locations={locations} />
        ) : (
          <ConversationPanel messages={messages} />
        )}
      </div>
    </div>
  );
}
