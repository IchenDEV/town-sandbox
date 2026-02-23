import { useState, useEffect, useRef, memo } from 'react';
import { getAgentAvatar } from '../../constants/icons';
import type { Agent } from '../../types';

interface AgentMarkerProps {
  agent: Agent;
  position: { x: number; y: number };
  onClick: () => void;
  speechMessage?: string;
}

export const AgentMarker = memo(function AgentMarker({ agent, position, onClick, speechMessage }: AgentMarkerProps) {
  const [visibleMessage, setVisibleMessage] = useState<string | null>(null);
  const [fading, setFading] = useState(false);
  const [showAbove, setShowAbove] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const avatarSvg = getAgentAvatar(agent.id);

  // Determine if bubble should show above or below based on position
  useEffect(() => {
    if (position.y < 15) {
      setShowAbove(false); // Too close to top, show below
    } else if (position.y > 85) {
      setShowAbove(true); // Too close to bottom, show above
    } else {
      setShowAbove(true); // Default to above
    }
  }, [position.y]);

  useEffect(() => {
    if (speechMessage) {
      setVisibleMessage(speechMessage);
      setFading(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setFading(true);
        setTimeout(() => setVisibleMessage(null), 500);
      }, 6000);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [speechMessage]);

  const displayMessage = visibleMessage || '';

  return (
    <div
      className="absolute flex flex-col items-center cursor-pointer z-30 transition-all duration-1000"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`
      }}
      onClick={onClick}
      data-agent-id={agent.id}
    >
      {/* Speech bubble - positioned outside to avoid clipping */}
      {visibleMessage && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            [showAbove ? 'bottom' : 'top']: '100%',
            transform: `translateX(-50%) ${showAbove ? 'translateY(-12px)' : 'translateY(12px)'}`,
            opacity: fading ? 0 : 1,
            transition: 'opacity 0.5s',
            zIndex: 50,
          }}
        >
          {/* Triangle pointer - OUTSIDE the bubble */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%) rotate(45deg)',
              [showAbove ? 'top' : 'bottom']: '-6px',
              width: '12px',
              height: '12px',
              backgroundColor: 'var(--color-bg-primary)',
              border: '1px solid var(--color-border-strong)',
            }}
          />
          {/* Bubble content */}
          <div
            style={{
              backgroundColor: 'var(--color-bg-primary)',
              border: '1px solid var(--color-border-strong)',
              boxShadow: '2px 2px 6px rgba(0,0,0,0.15)',
              fontFamily: 'Georgia, serif',
              color: 'var(--color-text-primary)',
              fontSize: '12px',
              padding: '8px 12px',
              minWidth: '80px',
              maxWidth: '150px',
              maxHeight: '48px',
              overflowY: 'auto',
              whiteSpace: 'normal',
              wordBreak: 'break-word',
              textAlign: 'center',
            }}
          >
            {displayMessage}
          </div>
        </div>
      )}
      <div
        className="w-8 h-8 hover:scale-110 transition-transform"
        style={{ filter: 'drop-shadow(1px 1px 1px rgba(74, 64, 56, 0.3))' }}
        dangerouslySetInnerHTML={{ __html: avatarSvg }}
      />
      <div
        className="absolute -bottom-4 px-1.5 py-0.5 text-[9px] font-semibold whitespace-nowrap"
        style={{
          backgroundColor: 'var(--color-text-primary)',
          color: 'var(--color-bg-primary)',
          fontFamily: 'Georgia, serif',
        }}
      >
        {agent.name}
      </div>
    </div>
  );
});
