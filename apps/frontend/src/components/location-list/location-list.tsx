import { useMemo } from 'react';
import type { Location, Agent } from '../../types';
import { ListCard } from '../common/list-card';
import { SectionHeader } from '../common/section-header';
import { StatusBadge } from '../common/status-badge';
import { locationIcons, getAgentAvatar } from '../../constants/icons';
import useTranslation from '../../hooks/useTranslation';

interface LocationListProps {
  locations: Location[];
  agents: Agent[];
  allAgents: Agent[];
  onLocationClick: (location: Location) => void;
  onAgentClick: (agent: Agent) => void;
}

export function LocationList({
  locations,
  agents,
  allAgents,
  onLocationClick,
  onAgentClick,
}: LocationListProps) {
  const { t } = useTranslation();

  // Sort agents: online first, then offline
  const sortedAgents = useMemo(() => {
    return [...allAgents].sort((a, b) => {
      // Online agents first
      if (a.isOnline && !b.isOnline) return -1;
      if (!a.isOnline && b.isOnline) return 1;
      return 0;
    });
  }, [allAgents]);
  const visibleLocations = locations.filter(loc => loc.id !== 'stock_exchange');

  const getLocationSubtitle = (loc: Location) => {
    if (loc.vibeTags && loc.vibeTags.length > 0) {
      return `#${loc.vibeTags.slice(0, 2).join(' #')}`;
    }
    return loc.description || '-';
  };

  const agentsByLocation = useMemo(() => {
    const map: Record<string, string[]> = {};
    agents.forEach(agent => {
      if (!map[agent.location]) {
        map[agent.location] = [];
      }
      map[agent.location].push(agent.name);
    });
    return map;
  }, [agents]);

  return (
    <div className="flex gap-6 h-full min-h-0 overflow-hidden">
      {/* Places */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <SectionHeader title={t('ui.places')} />
        <div className="flex-1 overflow-y-auto">
          {visibleLocations.map(loc => {
            const agentsHere = agentsByLocation[loc.id] || [];
            const icon = locationIcons[loc.id] || locationIcons.default;
            return (
              <ListCard
                key={loc.id}
                title={loc.name}
                subtitle={getLocationSubtitle(loc)}
                icon={icon}
                iconSize={28}
                onClick={() => onLocationClick(loc)}
              >
                {agentsHere.length > 0 && (
                  <div className="text-xs mt-0.5" style={{ color: 'var(--color-accent-gold)' }}>
                    {agentsHere.join(', ')}
                  </div>
                )}
              </ListCard>
            );
          })}
        </div>
      </div>

      {/* Residents */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <SectionHeader title={t('world.residents')} count={allAgents.length} />
        <div className="flex-1 overflow-y-auto">
          {sortedAgents.length === 0 ? (
            <span className="text-[var(--color-text-muted)] italic text-sm">{t('world.empty')}</span>
          ) : (
            sortedAgents.map(agent => (
              <ListCard
                key={agent.id}
                title={agent.name}
                subtitle={agent.id}
                icon={getAgentAvatar(agent.id)}
                iconSize={24}
                badge={<StatusBadge isOnline={agent.isOnline || false} showLabel={false} />}
                onClick={() => onAgentClick(agent)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
