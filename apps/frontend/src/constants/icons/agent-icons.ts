// Vintage newspaper engraving style avatars
// Uses currentColor for the line art, and the generated colors for a watercolor wash effect

const VINTAGE_COLOR = "currentColor";

const avatarColors = [
  { skin: '#F4E8D8', cloth: '#6A9080' },
  { skin: '#F0D8C8', cloth: '#9070A0' },
  { skin: '#E8D8C0', cloth: '#7090B0' },
  { skin: '#F4E0D0', cloth: '#C87060' },
  { skin: '#E0D8C8', cloth: '#A09060' },
  { skin: '#D8C8B0', cloth: '#607890' },
  { skin: '#F4E8D8', cloth: '#50A080' },
  { skin: '#E8D0C0', cloth: '#B07050' },
  { skin: '#F0E0D0', cloth: '#8060A0' },
  { skin: '#D8D0C0', cloth: '#709070' },
  { skin: '#F4E8D8', cloth: '#A07070' },
  { skin: '#E0D8C8', cloth: '#6080A0' },
  { skin: '#F0D8C8', cloth: '#907080' },
  { skin: '#E8D8C8', cloth: '#705890' },
  { skin: '#F4E0D0', cloth: '#908060' },
];

function getAvatarColor(agentId: string): { skin: string; cloth: string } {
  if (!agentId) return avatarColors[0];
  let hash = 0;
  for (let i = 0; i < agentId.length; i++) {
    hash = ((hash << 5) - hash) + agentId.charCodeAt(i);
    hash = hash & hash;
  }
  const index = Math.abs(hash) % avatarColors.length;
  return avatarColors[index];
}

// Generate different hairstyles/accessories based on ID
function getAvatarFeatures(agentId: string) {
  if (!agentId) return { hairType: 0, collarType: 0, hasGlasses: false };
  let hash = 0;
  for (let i = 0; i < agentId.length; i++) {
    hash = ((hash << 5) - hash) + agentId.charCodeAt(i);
    hash = hash & hash;
  }
  hash = Math.abs(hash);
  
  // 3 hair types, 2 collar types, 2 accessory types
  return {
    hairType: hash % 3,
    collarType: (hash >> 1) % 2,
    hasGlasses: (hash >> 2) % 3 === 0
  };
}

export function getAgentAvatar(agentId: string): string {
  const colors = getAvatarColor(agentId);
  const features = getAvatarFeatures(agentId);
  
  let hairPath = "";
  if (features.hairType === 0) {
    // Neatly parted hair
    hairPath = `<path d="M20 28 C20 16 44 16 44 28 C42 22 36 18 32 18 C28 18 22 22 20 28 Z" fill="${VINTAGE_COLOR}" opacity="0.8"/>
                <path d="M22 26 C26 20 32 18 38 22" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5"/>`;
  } else if (features.hairType === 1) {
    // Wavy/messy hair
    hairPath = `<path d="M18 30 C16 18 32 12 40 18 C46 22 46 30 46 30 C44 24 38 20 32 20 C24 20 20 24 18 30 Z" fill="${VINTAGE_COLOR}" opacity="0.8"/>
                <path d="M20 24 Q26 18 32 24 T42 24" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5"/>`;
  } else {
    // Short/slicked hair
    hairPath = `<path d="M22 26 C22 18 42 18 42 26 C40 22 36 20 32 20 C28 20 24 22 22 26 Z" fill="${VINTAGE_COLOR}" opacity="0.8"/>
                <path d="M24 22 L26 18 M28 20 L30 16 M34 20 L36 16 M38 22 L40 18" stroke="${VINTAGE_COLOR}" stroke-width="1"/>`;
  }

  let collarPath = "";
  if (features.collarType === 0) {
    // Rounded collar
    collarPath = `<path d="M26 46 C26 46 32 52 38 46" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5"/>
                  <path d="M24 46 C24 46 32 54 40 46" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="0.5"/>`;
  } else {
    // Pointed collar / tie
    collarPath = `<path d="M26 46 L32 52 L38 46" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5"/>
                  <line x1="32" y1="52" x2="32" y2="60" stroke="${VINTAGE_COLOR}" stroke-width="1.5"/>`;
  }

  let glassesPath = "";
  if (features.hasGlasses) {
    glassesPath = `<circle cx="27" cy="30" r="3.5" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1"/>
                   <circle cx="37" cy="30" r="3.5" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1"/>
                   <line x1="30.5" y1="30" x2="33.5" y2="30" stroke="${VINTAGE_COLOR}" stroke-width="1"/>
                   <line x1="23.5" y1="30" x2="20" y2="28" stroke="${VINTAGE_COLOR}" stroke-width="1"/>
                   <line x1="40.5" y1="30" x2="44" y2="28" stroke="${VINTAGE_COLOR}" stroke-width="1"/>`;
  }

  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <!-- Cameo / Portrait oval frame -->
    <ellipse cx="32" cy="32" rx="28" ry="30" fill="var(--color-bg-tertiary)" stroke="${VINTAGE_COLOR}" stroke-width="1" opacity="0.8"/>
    
    <!-- Shoulders / Cloth wash -->
    <path d="M16 60 C16 48 24 44 32 44 C40 44 48 48 48 60 Z" fill="${colors.cloth}" opacity="0.4"/>
    <!-- Shoulder outlines (engraved) -->
    <path d="M16 60 C16 48 24 44 32 44 C40 44 48 48 48 60" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="2"/>
    <path d="M18 60 C18 50 24 46 32 46 C40 46 46 50 46 60" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="0.5"/>
    <path d="M20 60 C20 54 26 48 32 48" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="0.5" stroke-dasharray="2,4"/>
    
    ${collarPath}

    <!-- Face wash -->
    <path d="M22 28 C22 18 42 18 42 28 C42 38 36 44 32 44 C28 44 22 38 22 28 Z" fill="${colors.skin}" opacity="0.7"/>
    
    <!-- Face outline -->
    <path d="M22 28 C22 18 42 18 42 28 C42 38 36 44 32 44 C28 44 22 38 22 28 Z" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5"/>
    
    <!-- Hatching shading on side of face -->
    <path d="M23 28 C23 34 26 40 30 42" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="0.5" stroke-dasharray="1,2" opacity="0.6"/>
    
    <!-- Hair -->
    ${hairPath}

    <!-- Eyes (vintage dots) -->
    <circle cx="27" cy="30" r="1.5" fill="${VINTAGE_COLOR}"/>
    <circle cx="37" cy="30" r="1.5" fill="${VINTAGE_COLOR}"/>
    
    <!-- Eyebrows -->
    <path d="M25 27 Q27 26 29 27 M35 27 Q37 26 39 27" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1"/>
    
    <!-- Nose (subtle L shape) -->
    <path d="M32 30 L32 36 L34 36" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1" opacity="0.8"/>
    
    <!-- Mouth -->
    <path d="M28 40 Q32 41 36 40" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5"/>
    <path d="M30 42 Q32 43 34 42" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="0.5"/>

    ${glassesPath}
  </svg>`;
}

export function getSystemIcon(): string {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="28" fill="var(--color-bg-tertiary)" stroke="currentColor" stroke-width="1" opacity="0.8"/>
    <circle cx="32" cy="30" r="11" fill="none" stroke="currentColor" stroke-width="2"/>
    <circle cx="32" cy="30" r="4" fill="currentColor" opacity="0.6"/>
    <g stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
      <line x1="32" y1="16" x2="32" y2="19"/>
      <line x1="32" y1="41" x2="32" y2="44"/>
      <line x1="19" y1="30" x2="22" y2="30"/>
      <line x1="42" y1="30" x2="45" y2="30"/>
      <line x1="23" y1="21" x2="25" y2="23"/>
      <line x1="39" y1="37" x2="41" y2="39"/>
      <line x1="41" y1="21" x2="39" y2="23"/>
      <line x1="25" y1="37" x2="23" y2="39"/>
    </g>
  </svg>`;
}

// Person icon for residents list
export function getPersonIcon(): string {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="32" cy="32" rx="28" ry="30" fill="var(--color-bg-tertiary)" stroke="${VINTAGE_COLOR}" stroke-width="1" opacity="0.8"/>
    <circle cx="32" cy="24" r="8" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="2"/>
    <!-- Hatching in the face area -->
    <path d="M28 20 L36 28 M28 24 L32 28" stroke="${VINTAGE_COLOR}" stroke-width="0.5" opacity="0.5"/>
    <path d="M16 56 C16 44 24 38 32 38 C40 38 48 44 48 56" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="2"/>
    <!-- Hatching in the body area -->
    <path d="M20 56 L32 44 M24 56 L36 44 M28 56 L40 44 M32 56 L44 44" stroke="${VINTAGE_COLOR}" stroke-width="0.5" opacity="0.5"/>
  </svg>`;
}
