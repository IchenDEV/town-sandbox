// Vintage newspaper engraving style activity icons
const VINTAGE_COLOR = "currentColor";

export const activityIcons: Record<string, string> = {
  // Work: Hammer and anvil or gear
  work: `<svg viewBox="0 0 24 24" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5">
    <path d="M14 6 L18 10 M16 8 L8 16" stroke-width="2"/>
    <rect x="14" y="4" width="6" height="4" transform="rotate(45 17 6)" fill="${VINTAGE_COLOR}"/>
    <circle cx="6" cy="18" r="2" fill="none"/>
    <path d="M4 16 L8 20 M6 16 L10 20" stroke-width="0.5" opacity="0.6"/>
  </svg>`,
  
  // Purchase: Old cash register or coins
  purchase: `<svg viewBox="0 0 24 24" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5">
    <circle cx="8" cy="14" r="4"/>
    <circle cx="12" cy="10" r="4"/>
    <circle cx="16" cy="16" r="4"/>
    <text x="8" y="16" font-size="6" font-family="serif" text-anchor="middle">$</text>
    <text x="12" y="12" font-size="6" font-family="serif" text-anchor="middle">$</text>
    <text x="16" y="18" font-size="6" font-family="serif" text-anchor="middle">$</text>
  </svg>`,
  
  // Sale: Handing over a package or money bag
  sale: `<svg viewBox="0 0 24 24" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5">
    <!-- Money bag -->
    <path d="M8 20 L16 20 C18 20 20 16 18 10 L14 4 L10 4 L6 10 C4 16 6 20 8 20 Z"/>
    <!-- Tie string -->
    <path d="M9 8 L15 8"/>
    <!-- Dollar sign -->
    <text x="12" y="16" font-size="8" font-family="serif" font-weight="bold" text-anchor="middle">$</text>
    <!-- Hatching shading -->
    <path d="M7 16 L9 18 M6 14 L10 18" stroke-width="0.5" opacity="0.6"/>
  </svg>`,
  
  // Move: Old compass rose or carriage wheel
  move: `<svg viewBox="0 0 24 24" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5">
    <circle cx="12" cy="12" r="10" stroke-dasharray="2,1"/>
    <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="none" stroke-width="1"/>
    <path d="M12 2 L12 22 M2 12 L22 12" stroke-width="0.5"/>
  </svg>`,
  
  // Broadcast: Megaphone / phonograph
  broadcast: `<svg viewBox="0 0 24 24" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5">
    <path d="M8 8 L18 4 C19 4 20 5 20 12 C20 19 19 20 18 20 L8 16 Z"/>
    <path d="M8 8 L8 16"/>
    <path d="M4 10 C3 10 2 11 2 12 C2 13 3 14 4 14"/>
    <!-- Sound waves -->
    <path d="M22 6 C23 8 23 16 22 18" stroke-width="1"/>
    <path d="M24 4 C26 8 26 16 24 20" stroke-width="1"/>
    <!-- Hatching inside cone -->
    <path d="M16 6 L16 18 M12 8 L12 16" stroke-width="0.5" opacity="0.6"/>
  </svg>`,
  
  // Eat: Fork and knife / vintage plate
  eat: `<svg viewBox="0 0 24 24" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5">
    <!-- Plate -->
    <ellipse cx="12" cy="16" rx="8" ry="3"/>
    <ellipse cx="12" cy="16" rx="6" ry="2" stroke-width="0.5"/>
    <!-- Steam -->
    <path d="M10 10 Q12 8 10 6 M14 10 Q16 8 14 6" stroke-width="1"/>
    <!-- Fork -->
    <path d="M4 14 L4 20 M3 10 L3 14 M5 10 L5 14 M4 10 L4 14" stroke-width="1"/>
    <line x1="2" y1="10" x2="6" y2="10" stroke-width="1"/>
    <!-- Knife -->
    <path d="M20 10 L20 20 M20 10 Q18 10 18 14 L20 14" stroke-width="1"/>
  </svg>`,
  
  // Sleep: Moon and stars or old bed
  sleep: `<svg viewBox="0 0 24 24" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5">
    <!-- Crescent moon -->
    <path d="M14 4 A8 8 0 0 0 14 18 A9 9 0 0 1 14 4 Z"/>
    <!-- Stars -->
    <path d="M4 8 L6 8 M5 7 L5 9 M20 6 L22 6 M21 5 L21 7 M20 16 L22 16 M21 15 L21 17" stroke-width="1"/>
    <!-- Shading on moon -->
    <path d="M12 8 L14 10 M12 12 L14 14" stroke-width="0.5" opacity="0.6"/>
  </svg>`,
  
  // Default: Pocket watch or generic seal
  default: `<svg viewBox="0 0 24 24" fill="none" stroke="${VINTAGE_COLOR}" stroke-width="1.5">
    <circle cx="12" cy="13" r="8"/>
    <circle cx="12" cy="13" r="7" stroke-width="0.5"/>
    <!-- Winding knob -->
    <rect x="10" y="2" width="4" height="3"/>
    <line x1="12" y1="5" x2="12" y2="13"/>
    <!-- Hands -->
    <line x1="12" y1="13" x2="16" y2="10"/>
    <!-- Hatching -->
    <path d="M6 9 L9 12 M6 13 L10 17" stroke-width="0.5" opacity="0.6"/>
  </svg>`
};

export function getActivityIcon(action: string): string {
  const lowerAction = action.toLowerCase();
  for (const [key, icon] of Object.entries(activityIcons)) {
    if (lowerAction.includes(key)) return icon;
  }
  return activityIcons.default;
}
