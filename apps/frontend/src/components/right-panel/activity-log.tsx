import { useMemo } from 'react';
import type { ActivityLog, Location } from '../../types';
import { locationIcons, getAgentAvatar, getSystemIcon } from '../../constants/icons';
import useTranslation from '../../hooks/useTranslation';

interface ActivityLogPanelProps {
  activityLogs?: ActivityLog[];
  locations?: Location[];
}

export function ActivityLogPanel({ activityLogs = [], locations = [] }: ActivityLogPanelProps) {
  const { t } = useTranslation();
  const locationMap = useMemo(() => {
    const map: Record<string, string> = {};
    locations.forEach(loc => { map[loc.id] = loc.name; });
    return map;
  }, [locations]);

  return (
    <div className="flex flex-col h-full min-h-0">
      <h3 className="text-sm font-bold tracking-wide uppercase py-1.5 border-b" style={{ color: 'var(--color-text-primary)', borderColor: 'var(--color-border)' }}>
        {t('ui.latestDispatches')}
      </h3>
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
        {activityLogs.length === 0 ? (
          <div className="py-3 text-[var(--color-text-muted)] italic text-[13px]">{t('ui.noDispatches')}</div>
        ) : (
          <div className="flex flex-col">
            {activityLogs.slice(0, 30).map((log, index) => (
              <ActivityLogItem
                key={log.id || `${log.timestamp}-${log.agentId}-${index}`}
                log={log}
                locationName={locationMap[log.location || ''] || log.location || ''}
                locationIcon={locationIcons[log.location || ''] || locationIcons.default}
                t={t}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ActivityLogItem({ log, locationName, locationIcon, t }: {
  log: ActivityLog; locationName: string; locationIcon: string; t: (key: string) => string;
}) {
  const isSystem = log.agentId === 'system';
  const avatar = isSystem ? getSystemIcon() : getAgentAvatar(log.agentId || '');

  return (
    <div className="py-2.5 border-b text-[13px] leading-normal transition-colors hover:bg-black/5" style={{ borderColor: 'var(--color-border)' }}>
      <div className="flex items-center gap-2.5">
        <div
          className="flex-shrink-0"
          style={{ width: 24, height: 24 }}
          dangerouslySetInnerHTML={{ __html: avatar }}
        />
        <div className="flex-1 min-w-0">
          <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{log.agentName}</span>
          <span className="ml-1" style={{ color: 'var(--color-text-secondary)' }}>{log.action}</span>
          {locationName && (
            <span className="inline-flex items-center text-xs mt-0.5 w-full" style={{ color: 'var(--color-text-muted)' }}>
              <span className="mr-1 italic">{t('ui.at')}</span>
              <span
                className="inline-flex items-center mr-1"
                style={{ width: 14, height: 14 }}
                dangerouslySetInnerHTML={{ __html: locationIcon }}
              />
              <span style={{ color: 'var(--color-text-primary)' }}>{locationName}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
