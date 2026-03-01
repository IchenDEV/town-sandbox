import { useState, useCallback, useMemo, useEffect } from 'react';
import { useWorldStore } from './store';
import useTranslation from './hooks/useTranslation';
import { AppLayout } from './components/app-layout';
import { ErrorView } from './components/error-view';
import type { Location, Agent } from './types';

type DetailType = 'location' | 'agent';
type DetailItem = Location | Agent;

export function App() {
  const { t } = useTranslation();
  const initialize = useWorldStore((state) => state.initialize);
  const locations = useWorldStore((state) => state.locations);
  const agents = useWorldStore((state) => state.agents);
  const allAgents = useWorldStore((state) => state.allAgents);
  const activityLogs = useWorldStore((state) => state.activityLogs);
  const messages = useWorldStore((state) => state.messages);
  const worldTime = useWorldStore((state) => state.worldTime);
  const weather = useWorldStore((state) => state.weather);
  const events = useWorldStore((state) => state.events);
  const loading = useWorldStore((state) => state.loading);
  const error = useWorldStore((state) => state.error);

  useEffect(() => {
    const cleanup = initialize();
    return () => { if (cleanup) cleanup(); };
  }, [initialize]);

  const [modalState, setModalState] = useState<{ isOpen: boolean; type: DetailType | null; item: DetailItem | null }>({
    isOpen: false,
    type: null,
    item: null
  });

  const locationNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    locations.forEach(loc => { map[loc.id] = loc.name; });
    return map;
  }, [locations]);

  const getLocationName = useCallback((locationId: string) => locationNameMap[locationId] || locationId, [locationNameMap]);
  const handleLocationClick = useCallback((location: Location) => setModalState({ isOpen: true, type: 'location', item: location }), []);
  const handleAgentClick = useCallback((agent: Agent) => setModalState({ isOpen: true, type: 'agent', item: agent }), []);
  const handleCloseModal = useCallback(() => setModalState({ isOpen: false, type: null, item: null }), []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[var(--color-bg-primary)]">
        <div className="text-[var(--color-text-muted)]">{t('common.loading')}</div>
      </div>
    );
  }

  if (error) {
    return <ErrorView error={error} />;
  }

  return (
    <AppLayout
      locations={locations}
      agents={agents}
      allAgents={allAgents}
      activityLogs={activityLogs}
      messages={messages}
      worldTime={worldTime}
      weather={weather}
      events={events}
      modalState={modalState}
      getLocationName={getLocationName}
      onLocationClick={handleLocationClick}
      onAgentClick={handleAgentClick}
      onCloseModal={handleCloseModal}
    />
  );
}
