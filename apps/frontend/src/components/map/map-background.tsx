export function MapBackground() {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full"
      style={{ backgroundColor: 'var(--color-map-bg)' }}
    >
      <defs>
        <pattern id="paper" patternUnits="userSpaceOnUse" width="100" height="100">
          <rect width="100" height="100" fill="var(--color-map-bg)"/>
          <circle cx="10" cy="10" r="0.5" fill="var(--color-map-sand)" opacity="0.5"/>
          <circle cx="30" cy="25" r="0.3" fill="var(--color-map-grass)" opacity="0.4"/>
          <circle cx="50" cy="50" r="0.4" fill="var(--color-map-sand)" opacity="0.3"/>
          <circle cx="70" cy="15" r="0.3" fill="var(--color-map-grass)" opacity="0.4"/>
          <circle cx="90" cy="40" r="0.5" fill="var(--color-map-sand)" opacity="0.5"/>
          <circle cx="20" cy="70" r="0.4" fill="var(--color-map-grass)" opacity="0.3"/>
          <circle cx="60" cy="80" r="0.3" fill="var(--color-map-sand)" opacity="0.4"/>
          <circle cx="80" cy="90" r="0.5" fill="var(--color-map-grass)" opacity="0.5"/>
        </pattern>
        <pattern id="grid" patternUnits="userSpaceOnUse" width="20" height="20">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--color-map-road)" strokeWidth="0.3" opacity="0.4"/>
        </pattern>
        <pattern id="waterVintage" patternUnits="userSpaceOnUse" width="16" height="16">
          <rect width="16" height="16" fill="var(--color-map-sand)"/>
          <path d="M0 8 Q4 6 8 8 T16 8" stroke="var(--color-map-water)" strokeWidth="0.5" fill="none" opacity="0.3"/>
        </pattern>
        <pattern id="forestVintage" patternUnits="userSpaceOnUse" width="12" height="12">
          <rect width="12" height="12" fill="var(--color-map-sand)"/>
          <circle cx="6" cy="6" r="3" fill="none" stroke="var(--color-map-forest)" strokeWidth="0.8"/>
        </pattern>
      </defs>
      <rect width="100" height="100" fill="url(#paper)"/>
      <rect width="100" height="100" fill="url(#grid)"/>
      <path d="M0 52 Q15 48 30 54 T60 50 T100 54" stroke="var(--color-map-water)" strokeWidth="2" fill="none" opacity="0.4"/>
      <path d="M0 52 Q15 48 30 54 T60 50 T100 54" stroke="var(--color-map-border)" strokeWidth="0.5" fill="none" opacity="0.3" strokeDasharray="2,2"/>
      <g opacity="0.25">
        <path d="M2 0 L18 38 L34 0" fill="none" stroke="var(--color-map-mountain)" strokeWidth="1"/>
        <path d="M2 0 L18 20 L34 0" fill="none" stroke="var(--color-map-border)" strokeWidth="0.5"/>
        <path d="M6 0 L18 16 L30 0" fill="none" stroke="var(--color-map-forest)" strokeWidth="0.3"/>
        <path d="M68 0 L86 36 L100 8 L100 0" fill="none" stroke="var(--color-map-mountain)" strokeWidth="1"/>
        <path d="M68 0 L86 20 L100 6 L100 0" fill="none" stroke="var(--color-map-border)" strokeWidth="0.5"/>
      </g>
      <g opacity="0.2">
        <circle cx="8" cy="82" r="8" fill="none" stroke="var(--color-map-forest)" strokeWidth="1"/>
        <circle cx="5" cy="79" r="4" fill="none" stroke="var(--color-map-forest)" strokeWidth="0.5"/>
        <circle cx="12" cy="84" r="3" fill="none" stroke="var(--color-map-forest)" strokeWidth="0.5"/>
        <circle cx="86" cy="84" r="7" fill="none" stroke="var(--color-map-forest)" strokeWidth="1"/>
        <circle cx="82" cy="81" r="3" fill="none" stroke="var(--color-map-forest)" strokeWidth="0.5"/>
        <circle cx="90" cy="85" r="3" fill="none" stroke="var(--color-map-forest)" strokeWidth="0.5"/>
      </g>
      <path d="M0 68 Q30 64 60 70 T100 66" stroke="var(--color-map-road)" strokeWidth="1.5" fill="none" strokeDasharray="3,2" opacity="0.5"/>
    </svg>
  );
}
