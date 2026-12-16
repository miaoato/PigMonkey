import React from 'react';

interface PetArtworkProps {
  variant: string;
  alt: string;
  className?: string;
}

export const PetArtwork: React.FC<PetArtworkProps> = ({
  variant,
  alt,
  className = '',
}) => {
  const renderScene = () => {
    switch (variant) {
      case 'svg:pig_landlord':
        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <rect width="200" height="200" fill="#FFECEE" />
            {/* Sparkles */}
            <circle cx="34" cy="40" r="3" fill="#FFD166" />
            <circle cx="164" cy="46" r="4" fill="#FFFFFF" />
            <path d="M36 146 L42 140 L48 146 L42 152 Z" fill="#FFFFFF" />
            <ellipse cx="100" cy="178" rx="54" ry="10" fill="#F6CDD4" />
            {/* Cozy Velvet Robe */}
            <path d="M46 176 Q54 122 100 122 Q146 122 154 176 Z" fill="#874D59" stroke="#3A2D2F" strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M74 124 L100 156 L126 124" fill="#FFFDF7" stroke="#3A2D2F" strokeWidth="4" strokeLinejoin="round" />
            <path d="M58 152 H142" stroke="#FFD166" strokeWidth="5" strokeLinecap="round" />
            {/* Ears */}
            <path d="M58 64 L46 36 L78 52 Z" fill="#FFB5C2" stroke="#3A2D2F" strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M142 64 L154 36 L122 52 Z" fill="#FFB5C2" stroke="#3A2D2F" strokeWidth="4.5" strokeLinejoin="round" />
            {/* Head */}
            <circle cx="100" cy="92" r="46" fill="#FFB5C2" stroke="#3A2D2F" strokeWidth="4.5" />
            <ellipse cx="70" cy="100" rx="9" ry="5.5" fill="#FF8FA3" opacity="0.7" />
            <ellipse cx="130" cy="100" rx="9" ry="5.5" fill="#FF8FA3" opacity="0.7" />
            {/* Crown / Sleep Cap */}
            <path d="M76 48 Q100 32 124 48" fill="#FFD166" stroke="#3A2D2F" strokeWidth="4" strokeLinecap="round" />
            {/* Happy Eyes & Snout */}
            <circle cx="80" cy="86" r="5" fill="#3A2D2F" />
            <circle cx="78" cy="84" r="1.8" fill="#FFFFFF" />
            <circle cx="120" cy="86" r="5" fill="#3A2D2F" />
            <circle cx="118" cy="84" r="1.8" fill="#FFFFFF" />
            <ellipse cx="100" cy="102" rx="18" ry="12" fill="#FF8FA3" stroke="#3A2D2F" strokeWidth="4" />
            <circle cx="93" cy="102" r="3.2" fill="#3A2D2F" />
            <circle cx="107" cy="102" r="3.2" fill="#3A2D2F" />
            {/* Gold Key */}
            <g transform="translate(142, 114) rotate(18)">
              <circle cx="14" cy="14" r="12" fill="#FFD166" stroke="#3A2D2F" strokeWidth="4" />
              <circle cx="14" cy="14" r="4.5" fill="#FFECEE" stroke="#3A2D2F" strokeWidth="3" />
              <rect x="11" y="26" width="6" height="24" rx="3" fill="#FFD166" stroke="#3A2D2F" strokeWidth="3.5" />
              <rect x="16" y="38" width="9" height="5" rx="2" fill="#FFD166" stroke="#3A2D2F" strokeWidth="3" />
            </g>
          </svg>
        );

      case 'svg:monkey_explorer':
        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <rect width="200" height="200" fill="#FFEFD3" />
            <circle cx="32" cy="42" r="3.5" fill="#FFFFFF" />
            <circle cx="168" cy="52" r="3" fill="#A4D5AC" />
            <ellipse cx="100" cy="178" rx="54" ry="10" fill="#F3DCAA" />
            {/* Backpack straps & vest */}
            <path d="M54 176 Q62 128 100 128 Q138 128 146 176 Z" fill="#D4A373" stroke="#3A2D2F" strokeWidth="4.5" />
            <path d="M72 132 V176 M128 132 V176" stroke="#874D59" strokeWidth="6" />
            {/* Ears */}
            <circle cx="48" cy="96" r="17" fill="#A66E4E" stroke="#3A2D2F" strokeWidth="4.5" />
            <circle cx="48" cy="96" r="9" fill="#FBE0C4" />
            <circle cx="152" cy="96" r="17" fill="#A66E4E" stroke="#3A2D2F" strokeWidth="4.5" />
            <circle cx="152" cy="96" r="9" fill="#FBE0C4" />
            {/* Head */}
            <circle cx="100" cy="96" r="44" fill="#A66E4E" stroke="#3A2D2F" strokeWidth="4.5" />
            <ellipse cx="100" cy="108" rx="32" ry="26" fill="#FBE0C4" />
            <ellipse cx="72" cy="108" rx="7" ry="4.5" fill="#FFB5C2" opacity="0.8" />
            <ellipse cx="128" cy="108" rx="7" ry="4.5" fill="#FFB5C2" opacity="0.8" />
            {/* Explorer Bucket Hat */}
            <path d="M58 64 L68 34 Q100 28 132 34 L142 64 Z" fill="#A4D5AC" stroke="#3A2D2F" strokeWidth="4.5" strokeLinejoin="round" />
            <ellipse cx="100" cy="64" rx="54" ry="11" fill="#A4D5AC" stroke="#3A2D2F" strokeWidth="4.5" />
            {/* Eyes & Smile */}
            <circle cx="82" cy="94" r="5" fill="#3A2D2F" />
            <circle cx="80" cy="92" r="1.8" fill="#FFFFFF" />
            <circle cx="118" cy="94" r="5" fill="#3A2D2F" />
            <circle cx="116" cy="92" r="1.8" fill="#FFFFFF" />
            <path d="M88 114 Q100 124 112 114" fill="none" stroke="#3A2D2F" strokeWidth="4" strokeLinecap="round" />
            {/* Polaroid Camera */}
            <rect x="68" y="136" width="64" height="40" rx="10" fill="#FFFDF7" stroke="#3A2D2F" strokeWidth="4" />
            <rect x="76" y="142" width="16" height="8" rx="3" fill="#FFB5C2" stroke="#3A2D2F" strokeWidth="2.5" />
            <circle cx="102" cy="158" r="12" fill="#FFD166" stroke="#3A2D2F" strokeWidth="3.5" />
            <circle cx="102" cy="158" r="5" fill="#3A2D2F" />
          </svg>
        );

      case 'svg:monkey_gymbro':
        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <rect width="200" height="200" fill="#FFEFD3" />
            <circle cx="34" cy="44" r="3" fill="#FFFFFF" />
            <circle cx="164" cy="40" r="3.5" fill="#FFB5C2" />
            <ellipse cx="100" cy="178" rx="54" ry="10" fill="#F3DCAA" />
            {/* Tank top */}
            <path d="M54 176 Q62 126 100 126 Q138 126 146 176 Z" fill="#A4D5AC" stroke="#3A2D2F" strokeWidth="4.5" />
            {/* Ears */}
            <circle cx="48" cy="92" r="17" fill="#A66E4E" stroke="#3A2D2F" strokeWidth="4.5" />
            <circle cx="48" cy="92" r="9" fill="#FBE0C4" />
            <circle cx="152" cy="92" r="17" fill="#A66E4E" stroke="#3A2D2F" strokeWidth="4.5" />
            <circle cx="152" cy="92" r="9" fill="#FBE0C4" />
            {/* Head */}
            <circle cx="100" cy="92" r="44" fill="#A66E4E" stroke="#3A2D2F" strokeWidth="4.5" />
            <ellipse cx="100" cy="104" rx="32" ry="26" fill="#FBE0C4" />
            {/* Sport Sweatband */}
            <path d="M56 72 Q100 58 144 72 L143 84 Q100 70 57 84 Z" fill="#FFB5C2" stroke="#3A2D2F" strokeWidth="4" strokeLinejoin="round" />
            <line x1="74" y1="68" x2="126" y2="68" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            {/* Eyes & Cheeks */}
            <circle cx="82" cy="96" r="5" fill="#3A2D2F" />
            <circle cx="80" cy="94" r="1.8" fill="#FFFFFF" />
            <circle cx="118" cy="96" r="5" fill="#3A2D2F" />
            <circle cx="116" cy="94" r="1.8" fill="#FFFFFF" />
            <ellipse cx="72" cy="108" rx="7" ry="4.5" fill="#FF8FA3" opacity="0.7" />
            <ellipse cx="128" cy="108" rx="7" ry="4.5" fill="#FF8FA3" opacity="0.7" />
            <path d="M88 114 Q100 123 112 114" fill="none" stroke="#3A2D2F" strokeWidth="4" strokeLinecap="round" />
            {/* Dumbbell */}
            <line x1="56" y1="154" x2="144" y2="154" stroke="#3A2D2F" strokeWidth="8" strokeLinecap="round" />
            <rect x="44" y="138" width="16" height="32" rx="6" fill="#FFD166" stroke="#3A2D2F" strokeWidth="4" />
            <rect x="140" y="138" width="16" height="32" rx="6" fill="#FFD166" stroke="#3A2D2F" strokeWidth="4" />
          </svg>
        );

      case 'svg:monkey_decorator':
        return (
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <rect width="200" height="200" fill="#FFEFD3" />
            <circle cx="36" cy="40" r="3" fill="#FFFFFF" />
            <circle cx="164" cy="48" r="3.5" fill="#A4D5AC" />
            <ellipse cx="100" cy="178" rx="54" ry="10" fill="#F3DCAA" />
            {/* Cozy Apron */}
            <path d="M54 176 Q62 126 100 126 Q138 126 146 176 Z" fill="#FFFDF7" stroke="#3A2D2F" strokeWidth="4.5" />
            {/* Ears */}
            <circle cx="48" cy="88" r="17" fill="#A66E4E" stroke="#3A2D2F" strokeWidth="4.5" />
            <circle cx="48" cy="88" r="9" fill="#FBE0C4" />
            <circle cx="152" cy="88" r="17" fill="#A66E4E" stroke="#3A2D2F" strokeWidth="4.5" />
            <circle cx="152" cy="88" r="9" fill="#FBE0C4" />
            {/* Head */}
            <circle cx="100" cy="88" r="44" fill="#A66E4E" stroke="#3A2D2F" strokeWidth="4.5" />
            <ellipse cx="100" cy="100" rx="32" ry="26" fill="#FBE0C4" />
            <circle cx="82" cy="90" r="5" fill="#3A2D2F" />
            <circle cx="80" cy="88" r="1.8" fill="#FFFFFF" />
            <circle cx="118" cy="90" r="5" fill="#3A2D2F" />
            <circle cx="116" cy="88" r="1.8" fill="#FFFFFF" />
            <ellipse cx="72" cy="102" rx="7" ry="4.5" fill="#FFB5C2" opacity="0.8" />
            <ellipse cx="128" cy="102" rx="7" ry="4.5" fill="#FFB5C2" opacity="0.8" />
            <path d="M88 108 Q100 116 112 108" fill="none" stroke="#3A2D2F" strokeWidth="4" strokeLinecap="round" />
            {/* Potted Monstera */}
            <path d="M74 146 L126 146 L118 176 L82 176 Z" fill="#FFB5C2" stroke="#3A2D2F" strokeWidth="4" strokeLinejoin="round" />
            <path d="M100 146 Q78 122 66 134 Q82 148 100 146 Z" fill="#A4D5AC" stroke="#3A2D2F" strokeWidth="3.5" />
            <path d="M100 146 Q122 122 134 134 Q118 148 100 146 Z" fill="#A4D5AC" stroke="#3A2D2F" strokeWidth="3.5" />
            <path d="M100 146 Q100 118 100 124" stroke="#3B6846" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        );

      case 'svg:badge_boba':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <rect width="120" height="120" fill="#FFEFD3" />
            <circle cx="24" cy="28" r="3" fill="#FFB5C2" />
            <circle cx="96" cy="30" r="3" fill="#FFFFFF" />
            <rect x="38" y="36" width="44" height="62" rx="10" fill="#D9B8FF" stroke="#3A2D2F" strokeWidth="4" />
            <path d="M36 36 L84 36" stroke="#3A2D2F" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="66" y1="16" x2="58" y2="54" stroke="#FFB5C2" strokeWidth="7" strokeLinecap="round" />
            <line x1="66" y1="16" x2="58" y2="54" stroke="#3A2D2F" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="50" cy="84" r="4.5" fill="#3A2D2F" />
            <circle cx="62" cy="86" r="4.5" fill="#3A2D2F" />
            <circle cx="72" cy="82" r="4.5" fill="#3A2D2F" />
            <path d="M54 58 Q60 63 66 58" fill="none" stroke="#3A2D2F" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );

      case 'svg:badge_nospend':
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <rect width="120" height="120" fill="#CBFDD2" />
            <circle cx="60" cy="60" r="36" fill="#FFFDF7" stroke="#3A2D2F" strokeWidth="4" />
            <path d="M60 32 Q78 48 60 74 Q42 48 60 32 Z" fill="#A4D5AC" stroke="#3A2D2F" strokeWidth="3.5" />
            <line x1="60" y1="42" x2="60" y2="86" stroke="#3A2D2F" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );

      case 'svg:badge_streak':
      default:
        return (
          <svg viewBox="0 0 120 120" className="w-full h-full">
            <rect width="120" height="120" fill="#FFECEE" />
            <polygon
              points="60,18 72,44 100,48 79,68 84,96 60,82 36,96 41,68 20,48 48,44"
              fill="#FFD166"
              stroke="#3A2D2F"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="52" cy="58" r="3.5" fill="#3A2D2F" />
            <circle cx="68" cy="58" r="3.5" fill="#3A2D2F" />
            <path d="M54 68 Q60 73 66 68" fill="none" stroke="#3A2D2F" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
    }
  };

  return (
    <div role="img" aria-label={alt} className={`overflow-hidden ${className}`}>
      {renderScene()}
    </div>
  );
};
