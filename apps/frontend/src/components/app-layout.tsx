import { Header } from './header';
import { MapCanvas } from './map';
import { LocationList } from './location-list';
import { RightPanel } from './right-panel';
import { DetailModal } from './detail-modal';
import { Footer } from './footer/footer';
import { ErrorBoundary } from './common/error-boundary';
import useTranslation from '../hooks/useTranslation';
import type { Location, Agent, WorldEvent } from '../types';

type DetailType = 'location' | 'agent';
type DetailItem = Location | Agent;

interface AppLayoutProps {
  locations: Location[];
  agents: Agent[];
  allAgents: Agent[];
  activityLogs: any[];
  messages: any[];
  worldTime: any;
  weather: any;
  events: WorldEvent[];
  modalState: { isOpen: boolean; type: DetailType | null; item: DetailItem | null };
  getLocationName: (id: string) => string;
  onLocationClick: (location: Location) => void;
  onAgentClick: (agent: Agent) => void;
  onCloseModal: () => void;
}

export function AppLayout({
  locations,
  agents,
  allAgents,
  activityLogs,
  messages,
  worldTime,
  weather,
  events,
  modalState,
  getLocationName,
  onLocationClick,
  onAgentClick,
  onCloseModal,
}: AppLayoutProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--color-bg-primary)]">
      <Header worldTime={worldTime} weather={weather} events={events} />
      <main className="flex-1 grid grid-cols-[1fr_340px] gap-12 px-8 py-6 max-w-[1400px] w-full mx-auto min-h-0 overflow-hidden">
        <div className="flex flex-col gap-8 min-h-0 h-full overflow-hidden">
          <section className="flex-[1.2] min-h-0 relative overflow-hidden">
            <ErrorBoundary>
              <div className="h-full relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 px-5 py-4 bg-gradient-to-b from-black/40 to-transparent z-10 flex justify-between items-center pointer-events-none">
                  <div className="text-white text-xs font-semibold uppercase tracking-widest drop-shadow-md">{t('ui.worldMap')}</div>
                  <div className="flex gap-4 text-white/90 text-xs drop-shadow-md">
                    <span>{locations.filter(l => l.id !== 'stock_exchange').length} {t('ui.places')}</span>
                    <span>·</span>
                    <span>{agents.length} {t('ui.online')}</span>
                  </div>
                </div>
                <MapCanvas
                  locations={locations}
                  agents={agents}
                  messages={messages}
                  onLocationClick={onLocationClick}
                  onAgentClick={onAgentClick}
                />
              </div>
            </ErrorBoundary>
          </section>
          <section className="flex-1 min-h-0 overflow-hidden">
            <ErrorBoundary>
              <LocationList
                locations={locations}
                agents={agents}
                allAgents={allAgents}
                onLocationClick={onLocationClick}
                onAgentClick={onAgentClick}
              />
            </ErrorBoundary>
          </section>
        </div>
        <section className="h-full min-h-0 overflow-hidden">
          <ErrorBoundary>
            <RightPanel activityLogs={activityLogs} locations={locations} messages={messages} />
          </ErrorBoundary>
        </section>
      </main>
      <Footer />
      <DetailModal
        isOpen={modalState.isOpen}
        type={modalState.type}
        item={modalState.item}
        locationName={getLocationName}
        onClose={onCloseModal}
      />
    </div>
  );
}
