export { locationIcons } from './icons/location-icons';
export { activityIcons, getActivityIcon } from './icons/activity-icons';
export { getAgentAvatar, getPersonIcon, getSystemIcon } from './icons/agent-icons';

export const agentIcon = `<svg viewBox="0 0 64 64">
  <defs>
    <linearGradient id="skin" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F4E8D8"/>
      <stop offset="100%" stop-color="#D8C8B0"/>
    </linearGradient>
    <linearGradient id="cloth" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#6A9080"/>
      <stop offset="100%" stop-color="#4A7060"/>
    </linearGradient>
  </defs>
  <circle cx="32" cy="24" r="12" fill="url(#skin)" stroke="#B8A890" stroke-width="1.5"/>
  <ellipse class="eye" cx="28" cy="22" rx="2.5" ry="2.5" fill="#302820"/>
  <ellipse class="eye" cx="36" cy="22" rx="2.5" ry="2.5" fill="#302820"/>
  <path d="M27 28 Q32 33 37 28" stroke="#B8A890" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M18 40 L18 52 Q18 56 22 56 L42 56 Q46 56 46 52 L46 40" fill="url(#cloth)" stroke="#3A6050" stroke-width="1.5"/>
  <path d="M22 40 L22 50" stroke="#4A7060" stroke-width="1"/>
  <path d="M32 40 L32 50" stroke="#4A7060" stroke-width="1"/>
  <path d="M42 40 L42 50" stroke="#4A7060" stroke-width="1"/>
</svg>`;
