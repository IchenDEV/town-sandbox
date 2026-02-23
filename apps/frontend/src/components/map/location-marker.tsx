import { memo } from 'react';
import type { Location } from '../../types';

interface LocationMarkerProps {
  location: Location;
  position: { x: number; y: number };
  icon: string;
  onClick: () => void;
}

export const LocationMarker = memo(function LocationMarker({ location, position, icon, onClick }: LocationMarkerProps) {
  return (
    <div
      className="absolute flex flex-col items-center cursor-pointer transition-all duration-200 z-20"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transformOrigin: 'bottom center'
      }}
      onClick={onClick}
    >
      <div
        className="w-10 h-10 transition-transform duration-200 hover:scale-110"
        style={{
          filter: 'drop-shadow(1px 1px 1px rgba(74, 64, 56, 0.3))',
        }}
        dangerouslySetInnerHTML={{ __html: icon }}
      />
      <div
        className="absolute bottom-full left-1/2 -translate-x-1/2 -translate-y-1 px-2 py-0.5 text-[9px] font-semibold whitespace-nowrap opacity-0 transition-all duration-200"
        style={{
          backgroundColor: 'var(--color-bg-primary)',
          color: 'var(--color-text-primary)',
          boxShadow: '1px 1px 3px rgba(74, 64, 56, 0.2)',
          border: '1px solid var(--color-border)',
          fontFamily: 'Georgia, serif',
        }}
      >
        {location.name}
      </div>
    </div>
  );
});
