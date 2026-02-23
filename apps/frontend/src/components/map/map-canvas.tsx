import { useMemo, useRef, useState } from 'react';
import { LocationMarker } from './location-marker';
import { AgentMarker } from './agent-marker';
import { MapBackground } from './map-background';
import { locationIcons } from '../../constants/icons';
import { locationPositions } from '../../constants/positions';
import { computeOffset } from './map-helpers';
import type { Location, Agent, Message } from '../../types';

interface MapCanvasProps {
  locations: Location[];
  agents: Agent[];
  messages: Message[];
  onLocationClick: (location: Location) => void;
  onAgentClick: (agent: Agent) => void;
}

export function MapCanvas({ locations, agents, messages, onLocationClick, onAgentClick }: MapCanvasProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const agentOffsets = useRef(new Map<string, { dx: number; dy: number }>());

  const visibleLocations = useMemo(
    () => locations.filter(loc => loc.id !== 'stock_exchange'),
    [locations]
  );

  const agentSpeech = useMemo(() => {
    const now = Date.now();
    const recentWindow = 15000;
    const map: Record<string, string> = {};
    for (const msg of messages) {
      if (now - msg.timestamp < recentWindow && !map[msg.from]) {
        map[msg.from] = msg.content;
      }
    }
    return map;
  }, [messages]);

  const toggleFullscreen = () => setIsFullscreen(!isFullscreen);

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isFullscreen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsFullscreen(false)}
      />
      <div
        className="w-full h-full relative transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
        style={isFullscreen ? {
          position: 'fixed',
          top: '5vh',
          left: '5vw',
          width: '90vw',
          height: '90vh',
          zIndex: 50,
          borderRadius: '12px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          transform: 'scale(1) translateZ(0)',
          overflow: 'hidden'
        } : {
          position: 'relative',
          top: '0',
          left: '0',
          width: '100%',
          height: '100%',
          zIndex: 1,
          borderRadius: '0px',
          boxShadow: 'none',
          transform: 'scale(1) translateZ(0)',
          overflow: 'hidden'
        }}
      >
        <button
          onClick={toggleFullscreen}
          className="absolute z-20 p-2 transition-opacity cursor-pointer"
          style={{ bottom: '12px', right: '12px', color: 'var(--color-text-muted)', opacity: isFullscreen ? 0.8 : 0.5 }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = isFullscreen ? '0.8' : '0.5')}
        >
          {isFullscreen ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
            </svg>
          )}
        </button>
        <MapBackground />
        {visibleLocations.map(location => {
          const pos = locationPositions[location.id] || { x: 50, y: 50 };
          return (
            <LocationMarker
              key={location.id}
              location={location}
              position={pos}
              icon={locationIcons[location.id] || locationIcons.default}
              onClick={() => onLocationClick(location)}
            />
          );
        })}
        {agents.map(agent => {
          const pos = locationPositions[agent.location] || { x: 50, y: 50 };
          const offset = agentOffsets.current.get(agent.id + ':' + agent.location)
            || computeOffset(agent.id, agent.location, agentOffsets.current);
          return (
            <AgentMarker
              key={agent.id}
              agent={agent}
              position={{ x: pos.x + offset.dx, y: pos.y + offset.dy }}
              onClick={() => onAgentClick(agent)}
              speechMessage={agentSpeech[agent.id]}
            />
          );
        })}
      </div>
    </>
  );
}
