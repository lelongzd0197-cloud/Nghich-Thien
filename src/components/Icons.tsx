import { SkillIconKind, WeaponId } from '../game/types';

export function WeaponIcon({ weapon, className = 'w-5 h-5' }: { weapon: WeaponId; className?: string }) {
  if (weapon === 'kiem') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M19 3l2 2-9.5 9.5-2-2L19 3z" fill="#6be0c2" stroke="#111917" strokeWidth="1.4" />
        <path d="M18.2 4.6l1 1-7.2 7.2-1-1 7.2-7.2z" fill="#e8fff9" />
        <path d="M7.5 11.5l5 5-1.5 1.5-2-2-3.5 3.5-1.5-1.5 3.5-3.5-2-2 1.5-1.5z" fill="#e5c16a" stroke="#111917" strokeWidth="1.2" />
      </svg>
    );
  }
  if (weapon === 'truong') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M6 20L15.5 10.5" stroke="#8b5a2b" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="17" cy="7" r="4.2" fill="#93c5fd" stroke="#111917" strokeWidth="1.4" />
        <circle cx="16.2" cy="6.2" r="1.4" fill="#f0f9ff" />
        <path d="M13 6l-1.5-2M20 10l2 1.5M18 2l.5-1.5" stroke="#c4b5fd" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (weapon === 'cung') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M6 18C5 11 11 5 18 6" fill="none" stroke="#e5c16a" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="6" y1="18" x2="18" y2="6" stroke="#f3ead2" strokeWidth="1.1" />
        <line x1="5" y1="19" x2="19" y2="5" stroke="#fb923c" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M19 5l-4 .5 3.5 3.5L19 5z" fill="#fde047" stroke="#111917" strokeWidth="1" />
      </svg>
    );
  }
  if (weapon === 'dao') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M5 19l4-4" stroke="#7c2d12" strokeWidth="3" strokeLinecap="round" />
        <path d="M8.5 14.5l2 2" stroke="#facc15" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M10 14L19 3c2.2 3.2 1.8 7.5-1.5 10.8L12 16l-2-2z" fill="#ef4444" stroke="#111917" strokeWidth="1.3" />
        <path d="M13 13l5-6.5" stroke="#fde047" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (weapon === 'quyen') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M7 11V8a2 2 0 014 0v2m0-2a2 2 0 014 0v2m0-1a2 2 0 013.5 1.3V14a6 6 0 01-6 6H10a5 5 0 01-5-5v-3a2 2 0 012-1z" fill="#facc15" stroke="#111917" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M9 14l2.5-2.5L13 14l2.5-2.5" fill="none" stroke="#fef9c3" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 19L4 9a11 11 0 0116 0l-8 10z" fill="#2dd4bf" stroke="#111917" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M12 19L8 7.2M12 19V5.8M12 19l4-11.8" stroke="#e8fff9" strokeWidth="1" opacity="0.85" />
      <circle cx="12" cy="19" r="1.8" fill="#e5c16a" stroke="#111917" strokeWidth="1" />
    </svg>
  );
}

export function SkillIcon({
  kind,
  color,
  className = 'w-6 h-6',
}: {
  kind: SkillIconKind;
  color: string;
  className?: string;
}) {
  switch (kind) {
    case 'wave':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 17c4-8 10-12 16-12-2 6-6 12-14 14l-2-2z" fill={color} stroke="#0f1715" strokeWidth="1.4" />
          <path d="M7 15c3-5 7-8 11-8" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'orbit_swords':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" fill="none" stroke={color} strokeWidth="1.8" strokeDasharray="3.5 2.5" />
          <circle cx="12" cy="12" r="2.6" fill="#e5c16a" stroke="#0f1715" strokeWidth="1.1" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <rect
              key={deg}
              x="10.9"
              y="1.2"
              width="2.2"
              height="5"
              rx="0.5"
              fill="#e8fff9"
              stroke="#0f1715"
              strokeWidth="0.6"
              transform={`rotate(${deg} 12 12)`}
            />
          ))}
        </svg>
      );
    case 'giant_sword':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="19" r="5" fill="none" stroke="#e5c16a" strokeWidth="1.4" opacity="0.8" />
          <path d="M12 2l2.6 3.5V14h3v2h-3.6v4.5h-4V16H6.4v-2h3V5.5L12 2z" fill={color} stroke="#0f1715" strokeWidth="1.2" />
          <rect x="11.2" y="4.5" width="1.6" height="9.5" fill="#fffbeb" />
        </svg>
      );
    case 'sword_rain':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M6 3v9M12 1v12M18 4v9M9 8v11M15 9v10" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M6 12l-1.5-2.5M12 13l-1.5-2.5M18 13l-1.5-2.5" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
          <ellipse cx="12" cy="20" rx="8" ry="2.2" fill="none" stroke="#f5d376" strokeWidth="1.4" />
        </svg>
      );
    case 'frost_bolt':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <polygon points="12,2 19,9 15,21 9,21 5,9" fill={color} stroke="#0f1715" strokeWidth="1.4" />
          <polygon points="12,5 15.5,10 12,18 8.5,10" fill="#e0f2fe" />
        </svg>
      );
    case 'triple_lightning':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M7 2L4 11h3l-1 8 5-9H8l1-8z" fill={color} stroke="#0f1715" strokeWidth="1" />
          <path d="M13 1L9.5 11h3.5l-1.5 11 6.5-12h-3.8L16 1z" fill="#f5f3ff" stroke="#0f1715" strokeWidth="1" />
          <path d="M20 4l-2.5 7h2.5l-1 7 3.5-8H20l1-6z" fill={color} stroke="#0f1715" strokeWidth="0.9" />
        </svg>
      );
    case 'ice_pillar':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <polygon points="12,2 16.5,8 15,20 9,20 7.5,8" fill={color} stroke="#0f1715" strokeWidth="1.3" />
          <polygon points="12,4 14,9 13,18 11,18 10,9" fill="#f0f9ff" />
          <path d="M4 17l3-4M20 17l-3-4M5 20h14" stroke="#bae6fd" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'wuxing_array':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="rgba(245,211,118,0.16)" stroke={color} strokeWidth="1.6" />
          <circle cx="12" cy="12" r="5.5" fill="none" stroke="#6be0c2" strokeWidth="1.2" strokeDasharray="2 2" />
          <polygon points="12,3.5 20,9.5 17,18.5 7,18.5 4,9.5" fill="none" stroke={color} strokeWidth="1.1" />
          <circle cx="12" cy="3.5" r="1.6" fill="#facc15" />
          <circle cx="20" cy="9.5" r="1.6" fill="#4ade80" />
          <circle cx="17" cy="18.5" r="1.6" fill="#38bdf8" />
          <circle cx="7" cy="18.5" r="1.6" fill="#f87171" />
          <circle cx="4" cy="9.5" r="1.6" fill="#d97706" />
        </svg>
      );
    case 'fan_arrows':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 18L19 5M4 12h16M4 6l15 13" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M19 5l-3.5.5 2.5 2.5L19 5zM20 12l-3-2v4l3-2zM19 19l-1-3-2.5 2.5L19 19z" fill="#dcfce7" />
        </svg>
      );
    case 'phoenix_arrow':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M3 19l14-14" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M19 5l-6 1 5 5 1-6z" fill="#fde047" stroke="#0f1715" strokeWidth="1.1" />
          <path d="M6 12c2-3 5-2 6 0M11 17c3 1 4 0 5-2" fill="none" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'dash_shadow':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 17c4-2 6-5 8-9l2 4 5-1-3 7c-4 1-8 1-12-1z" fill={color} opacity="0.45" />
          <path d="M8 15c3-2 5-5 7-9l2 4 4-1-2.5 6.5c-3 1-7 1-10.5-.5z" fill={color} stroke="#0f1715" strokeWidth="1.2" />
          <path d="M3 9h5M2 13h4" stroke="#f0fdfa" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'fire_rain':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M5 3l3 10M11 1l3 11M17 3l2 10M8 8l3 10M14 7l3 10" stroke="#fb923c" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="12" cy="20" rx="8.5" ry="2.3" fill="rgba(239,68,68,0.28)" stroke="#f87171" strokeWidth="1.4" />
        </svg>
      );
    case 'flame_slash':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 18C7 9 14 5 21 5c-2 6-7 11-15 14l-2-1z" fill={color} stroke="#0f1715" strokeWidth="1.3" />
          <path d="M8 15c3-5 7-7 10-8" fill="none" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'crimson_cleave':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="none" stroke={color} strokeWidth="2.8" strokeDasharray="10 4" />
          <circle cx="12" cy="12" r="4" fill="#fde047" opacity="0.85" />
          <path d="M4 12h16M12 4v16" stroke="#fee2e2" strokeWidth="1.1" opacity="0.7" />
        </svg>
      );
    case 'blood_dash':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M3 15l8-8 3 3 6-4-4 8-3-2-6 5-4-2z" fill={color} stroke="#0f1715" strokeWidth="1.2" />
          <path d="M4 9h6M3 19h8" stroke="#fecdd3" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'hell_blade':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 2l4 5v8l-4 6-4-6V7l4-5z" fill={color} stroke="#0f1715" strokeWidth="1.3" />
          <path d="M12 4v14" stroke="#ef4444" strokeWidth="2" />
          <ellipse cx="12" cy="20" rx="8" ry="2" fill="rgba(239,68,68,0.45)" stroke="#fb923c" strokeWidth="1.2" />
        </svg>
      );
    case 'earth_punch':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="6.5" fill={color} stroke="#0f1715" strokeWidth="1.4" />
          <path d="M8 10h8M8 13h6M10 16h5" stroke="#713f12" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'iron_guard':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 2l8 3.5v6c0 5-3.5 9-8 10.5-4.5-1.5-8-5.5-8-10.5v-6L12 2z" fill={color} stroke="#0f1715" strokeWidth="1.3" />
          <path d="M12 5.5v13M8 11h8" stroke="#fef3c7" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'quake_slam':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <ellipse cx="12" cy="17" rx="9" ry="4" fill="none" stroke={color} strokeWidth="2" />
          <path d="M12 3v12M8 11l4 4 4-4" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 17l-2-4M19 17l2-4" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'thunder_fist':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M13 2L5 13h6l-1 9 9-12h-6l0-8z" fill={color} stroke="#0f1715" strokeWidth="1.2" />
          <circle cx="12" cy="12" r="9" fill="none" stroke="#c4b5fd" strokeWidth="1.2" strokeDasharray="3 2" />
        </svg>
      );
    case 'wind_blade':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M3 14c4-6 10-8 16-6-4 3-8 6-13 9l-3-3z" fill={color} stroke="#0f1715" strokeWidth="1.2" />
          <path d="M6 19c4-3 9-4 14-3" fill="none" stroke="#e8fff9" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'spirit_whirl':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <ellipse cx="12" cy="6" rx="8" ry="2.2" fill="none" stroke={color} strokeWidth="1.8" />
          <ellipse cx="12" cy="12" rx="6" ry="1.9" fill="none" stroke="#bae6fd" strokeWidth="1.7" />
          <ellipse cx="12" cy="18" rx="3.5" ry="1.4" fill="none" stroke={color} strokeWidth="1.6" />
        </svg>
      );
    case 'heal_breeze':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 5v14M5 12h14" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="9" fill="none" stroke="#bbf7d0" strokeWidth="1.4" />
        </svg>
      );
    case 'sky_hurricane':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M3 6c5-2 13-2 18 0M5 11c4-2 10-2 14 0M8 16c2-1 6-1 8 0M11 20h2" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="12" cy="12" r="9.5" fill="none" stroke="#99f6e4" strokeWidth="1" strokeDasharray="3 3" />
        </svg>
      );
  }
}

export function FlightSwordIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M2 15l14-4 5-1-3 3-14 4-2-2z" fill="#6be0c2" stroke="#0f1715" strokeWidth="1.2" />
      <path d="M4 15.2l11.5-3.2" stroke="#e8fff9" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M4 19h10M7 21h9" stroke="#e5c16a" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function PillIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="7" fill="#f5c95e" stroke="#111917" strokeWidth="1.4" />
      <circle cx="9.8" cy="9.8" r="2.1" fill="#fffbeb" />
      <path d="M12 6.5a5.5 5.5 0 015.5 5.5" fill="none" stroke="#c93b2b" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function SunMoonIcon({ isNight, className = 'w-4 h-4' }: { isNight: boolean; className?: string }) {
  if (isNight) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z" fill="#fde68a" stroke="#18202c" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" fill="#f5c95e" stroke="#2c2214" strokeWidth="1.2" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" stroke="#f5c95e" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
