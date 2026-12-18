import React from 'react';

export const LotusLogo: React.FC<{
  size?: number;
  glowing?: boolean;
  className?: string;
}> = ({ size = 36, glowing = false, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 84"
    fill="none"
    className={className}
    style={glowing ? { filter: 'drop-shadow(0 0 14px rgba(232, 162, 255, 0.9))' } : undefined}
  >
    <defs>
      <linearGradient id="lotusGradGlow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FCE7FF" />
        <stop offset="50%" stopColor="#F0ABFC" />
        <stop offset="100%" stopColor="#C084FC" />
      </linearGradient>
      <linearGradient id="lotusGradDeep" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#5D2B97" />
        <stop offset="100%" stopColor="#8E54C8" />
      </linearGradient>
    </defs>
    <g
      stroke={glowing ? 'url(#lotusGradGlow)' : 'url(#lotusGradDeep)'}
      strokeWidth={glowing ? 4.2 : 3.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={glowing ? 'rgba(240, 171, 252, 0.14)' : 'rgba(142, 84, 200, 0.08)'}
    >
      {/* Center petal */}
      <path d="M60 72 C46 52 44 26 60 10 C76 26 74 52 60 72 Z" />
      {/* Inner side petals */}
      <path d="M60 72 C38 60 22 38 26 16 C46 28 54 48 60 72 Z" />
      <path d="M60 72 C82 60 98 38 94 16 C74 28 66 48 60 72 Z" />
      {/* Outer petals */}
      <path d="M60 72 C32 70 10 56 8 36 C30 38 48 52 60 72 Z" />
      <path d="M60 72 C88 70 110 56 112 36 C90 38 72 52 60 72 Z" />
    </g>
  </svg>
);

export const LavenderCornerLeaves: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
    {/* Subtle top curve */}
    <svg className="absolute -top-6 left-0 w-full opacity-35" viewBox="0 0 400 120" fill="none">
      <path d="M-20 95 C90 25 220 115 420 20" stroke="#A78BFA" strokeWidth="1.2" />
      <path d="M-10 45 C110 100 240 5 410 70" stroke="#C4B5FD" strokeWidth="1" />
    </svg>
    {/* Top right lavender branch */}
    <svg className="absolute -top-2 -right-3 w-36 h-36 opacity-55" viewBox="0 0 160 160" fill="none">
      <path d="M148 8 C126 36 108 66 96 102" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" />
      <ellipse cx="122" cy="36" rx="18" ry="8" transform="rotate(-35 122 36)" fill="#C4B5FD" opacity="0.7" />
      <ellipse cx="104" cy="54" rx="19" ry="8" transform="rotate(-15 104 54)" fill="#A78BFA" opacity="0.55" />
      <ellipse cx="136" cy="58" rx="17" ry="7" transform="rotate(-65 136 58)" fill="#DDD6FE" opacity="0.8" />
      <ellipse cx="116" cy="82" rx="15" ry="7" transform="rotate(-40 116 82)" fill="#C4B5FD" opacity="0.65" />
      <circle cx="84" cy="42" r="3" fill="#A78BFA" opacity="0.6" />
      <circle cx="72" cy="56" r="2" fill="#C084FC" opacity="0.5" />
    </svg>
    {/* Bottom left leaves */}
    <svg className="absolute -bottom-3 -left-4 w-36 h-36 opacity-50" viewBox="0 0 160 160" fill="none">
      <path d="M14 152 C28 118 42 86 58 58" stroke="#8B5CF6" strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="36" cy="116" rx="20" ry="9" transform="rotate(-55 36 116)" fill="#C4B5FD" opacity="0.75" />
      <ellipse cx="52" cy="96" rx="18" ry="8" transform="rotate(-25 52 96)" fill="#A78BFA" opacity="0.5" />
      <ellipse cx="28" cy="84" rx="16" ry="7" transform="rotate(-78 28 84)" fill="#DDD6FE" opacity="0.7" />
      <circle cx="74" cy="128" r="3.5" fill="#C4B5FD" opacity="0.7" />
    </svg>
    {/* Bottom right leaves */}
    <svg className="absolute -bottom-3 -right-4 w-36 h-36 opacity-50" viewBox="0 0 160 160" fill="none">
      <path d="M146 150 C128 122 114 96 102 68" stroke="#8B5CF6" strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="122" cy="114" rx="20" ry="8" transform="rotate(42 122 114)" fill="#C4B5FD" opacity="0.7" />
      <ellipse cx="106" cy="96" rx="16" ry="7" transform="rotate(20 106 96)" fill="#A78BFA" opacity="0.45" />
      <ellipse cx="136" cy="90" rx="16" ry="7" transform="rotate(72 136 90)" fill="#DDD6FE" opacity="0.7" />
    </svg>
  </div>
);

export const MotherBabyIllustration: React.FC<{ className?: string }> = ({ className = 'w-44 h-44' }) => (
  <svg viewBox="0 0 220 220" fill="none" className={className}>
    <circle cx="110" cy="110" r="96" fill="url(#mbGlow)" />
    <defs>
      <radialGradient id="mbGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F5EEFF" />
        <stop offset="100%" stopColor="#E4D2FA" stopOpacity="0.45" />
      </radialGradient>
    </defs>
    {/* Soft heart */}
    <path
      d="M52 108 C46 100 34 102 34 111 C34 119 46 126 52 132 C58 126 70 119 70 111 C70 102 58 100 52 108 Z"
      stroke="#7C3AED"
      strokeWidth="2"
      fill="#EDE9FE"
    />
    {/* Mother hair & bun */}
    <circle cx="144" cy="54" r="20" fill="#DDD6FE" stroke="#5B21B6" strokeWidth="2.2" />
    <path
      d="M84 82 C84 52 118 42 138 58 C156 72 152 104 142 122 C132 106 112 96 92 100 C85 95 84 89 84 82 Z"
      fill="#C4B5FD"
      stroke="#5B21B6"
      strokeWidth="2.2"
    />
    {/* Mother face */}
    <path
      d="M92 88 C90 106 102 122 118 122 C132 122 140 110 138 92"
      fill="#FDF4FF"
      stroke="#5B21B6"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Closed peaceful eye & smile */}
    <path d="M102 98 Q108 103 114 98" stroke="#5B21B6" strokeWidth="2" strokeLinecap="round" />
    <path d="M111 111 Q116 115 121 112" stroke="#7C3AED" strokeWidth="1.8" strokeLinecap="round" />
    {/* Mother arms & shawl */}
    <path
      d="M72 184 C74 144 92 128 122 128 C154 128 168 148 168 184"
      fill="#DDD6FE"
      stroke="#5B21B6"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Baby head & swaddle */}
    <circle cx="96" cy="138" r="21" fill="#FFF7FF" stroke="#5B21B6" strokeWidth="2.2" />
    <path d="M88 138 Q92 141 96 138" stroke="#5B21B6" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M101 138 Q105 141 108 138" stroke="#5B21B6" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M76 164 C84 152 114 150 130 164 C138 171 138 184 134 190 L76 190 Z"
      fill="#FAF5FF"
      stroke="#5B21B6"
      strokeWidth="2.2"
    />
  </svg>
);

export const FatherBabyIllustration: React.FC<{ className?: string }> = ({ className = 'w-44 h-44' }) => (
  <svg viewBox="0 0 220 220" fill="none" className={className}>
    <circle cx="110" cy="110" r="96" fill="#EFE4FD" opacity="0.65" />
    {/* Father hair */}
    <path
      d="M84 74 C82 52 108 42 132 52 C146 58 148 76 142 88 C128 76 102 76 84 84 Z"
      fill="#A78BFA"
      stroke="#4C1D95"
      strokeWidth="2.2"
    />
    {/* Father face */}
    <path
      d="M88 80 C86 104 98 122 114 122 C130 122 140 106 138 82"
      fill="#FDF4FF"
      stroke="#4C1D95"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path d="M101 97 Q106 101 111 97" stroke="#4C1D95" strokeWidth="2" strokeLinecap="round" />
    <path d="M120 97 Q125 101 130 97" stroke="#4C1D95" strokeWidth="2" strokeLinecap="round" />
    <path d="M108 111 Q114 115 120 111" stroke="#6D28D9" strokeWidth="1.8" strokeLinecap="round" />
    {/* Shoulders & arms */}
    <path
      d="M62 188 C66 142 84 126 116 126 C150 126 168 146 170 188"
      fill="#DDD6FE"
      stroke="#4C1D95"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Baby cradled */}
    <circle cx="128" cy="138" r="20" fill="#FFF7FF" stroke="#4C1D95" strokeWidth="2.2" />
    <path d="M120 139 Q124 142 128 139" stroke="#4C1D95" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M92 162 C104 148 136 150 148 166 L146 190 L88 190 Z"
      fill="#FAF5FF"
      stroke="#4C1D95"
      strokeWidth="2.2"
    />
  </svg>
);

export const DoctorIllustration: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => (
  <svg viewBox="0 0 140 140" fill="none" className={className}>
    <circle cx="70" cy="70" r="62" fill="#EFE4FD" />
    <circle cx="70" cy="48" r="18" fill="#FDF4FF" stroke="#5B21B6" strokeWidth="2.5" />
    <path d="M52 46 C52 30 88 30 88 46 C80 38 60 38 52 46 Z" fill="#6D28D9" />
    <path d="M63 48 Q66 51 69 48" stroke="#5B21B6" strokeWidth="2" strokeLinecap="round" />
    <path d="M73 48 Q76 51 79 48" stroke="#5B21B6" strokeWidth="2" strokeLinecap="round" />
    <path d="M36 116 C38 86 52 74 70 74 C88 74 102 86 104 116" fill="#FFFFFF" stroke="#5B21B6" strokeWidth="2.5" />
    <path d="M58 76 L70 96 L82 76" fill="#DDD6FE" stroke="#5B21B6" strokeWidth="2" />
    {/* Stethoscope */}
    <path d="M54 78 C50 96 58 106 66 106" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="68" cy="106" r="4" fill="#7C3AED" />
    {/* Plus icon */}
    <path d="M112 36 V50 M105 43 H119" stroke="#8B5CF6" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export const MeditationIllustration: React.FC<{ className?: string }> = ({ className = 'w-44 h-44' }) => (
  <svg viewBox="0 0 200 200" fill="none" className={className}>
    <circle cx="100" cy="100" r="88" fill="#F5EEFF" stroke="#DDD6FE" strokeWidth="2" />
    {/* Cloud */}
    <path d="M132 54 H158 C164 54 166 44 158 42 C156 35 144 35 141 42 C134 42 132 54 132 54 Z" fill="#C4B5FD" />
    {/* Leaves */}
    <path d="M52 136 C44 112 46 86 56 68" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="46" cy="96" rx="10" ry="5" transform="rotate(-30 46 96)" fill="#C4B5FD" />
    <ellipse cx="56" cy="112" rx="10" ry="5" transform="rotate(20 56 112)" fill="#DDD6FE" />
    {/* Meditating person */}
    <circle cx="100" cy="64" r="14" fill="#9F74D1" />
    <path d="M84 62 C84 48 116 48 116 62 C112 56 88 56 84 62 Z" fill="#5B21B6" />
    <path d="M74 128 C76 96 86 84 100 84 C114 84 124 96 126 128 Z" fill="#8B5CF6" />
    <ellipse cx="100" cy="134" rx="44" ry="12" fill="#7C3AED" />
    <ellipse cx="100" cy="144" rx="54" ry="8" fill="#DDD6FE" opacity="0.8" />
  </svg>
);
