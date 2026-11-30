import React, { useId } from 'react';
import { AVATAR_BGS, AVATAR_COLORS, normalizeAvatar } from '../utils/avatar';

export function CategoryMascot({ type, size = 44, className = '' }) {
  const s = { width: size, height: size, display: 'inline-block', flexShrink: 0 };

  switch (type) {
    case 'helmet': // Historia
      return (
        <svg viewBox="0 0 64 64" style={s} className={className} aria-hidden="true">
          <path d="M22 10 C32 2, 46 6, 52 16 C44 15, 36 16, 28 19 Z" fill="#EF4444" />
          <path d="M14 34 C14 20, 22 14, 32 14 C42 14, 50 20, 50 34 L50 48 C50 53, 45 56, 39 56 L25 56 C19 56, 14 53, 14 48 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
          <path d="M18 32 H46 V40 H36 V49 H28 V40 H18 Z" fill="#FEF3C7" />
          <circle cx="24" cy="36" r="4" fill="#1F2937" />
          <circle cx="40" cy="36" r="4" fill="#1F2937" />
          <circle cx="25.3" cy="34.7" r="1.4" fill="#FFF" />
          <circle cx="41.3" cy="34.7" r="1.4" fill="#FFF" />
          <path d="M29 45 Q32 48 35 45" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'gamepad': // PC & Gaming
      return (
        <svg viewBox="0 0 64 64" style={s} className={className} aria-hidden="true">
          <rect x="8" y="18" width="48" height="30" rx="15" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="3" />
          <ellipse cx="22" cy="31" rx="6.5" ry="6.5" fill="#FFF" />
          <ellipse cx="42" cy="31" rx="6.5" ry="6.5" fill="#FFF" />
          <circle cx="23" cy="31" r="3.4" fill="#1E1B4B" />
          <circle cx="43" cy="31" r="3.4" fill="#1E1B4B" />
          <circle cx="24.2" cy="29.6" r="1.3" fill="#FFF" />
          <circle cx="44.2" cy="29.6" r="1.3" fill="#FFF" />
          <path d="M28 40 Q32 44 36 40" stroke="#FFF" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <rect x="13" y="21" width="6" height="3" rx="1.5" fill="#C4B5FD" />
          <circle cx="49" cy="23" r="2.2" fill="#34D399" />
          <circle cx="52" cy="27" r="2.2" fill="#F472B6" />
        </svg>
      );

    case 'popcorn': // Cine & Series
      return (
        <svg viewBox="0 0 64 64" style={s} className={className} aria-hidden="true">
          <circle cx="21" cy="20" r="8" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.2" />
          <circle cx="32" cy="16" r="9" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="2.2" />
          <circle cx="43" cy="20" r="8" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.2" />
          <path d="M15 24 H49 L44 56 H20 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="3" strokeLinejoin="round" />
          <path d="M23 24 L25 56 M32 24 V56 M41 24 L39 56" stroke="#FCE7F3" strokeWidth="4" />
          <circle cx="25" cy="38" r="4.5" fill="#FFF" />
          <circle cx="39" cy="38" r="4.5" fill="#FFF" />
          <circle cx="25.8" cy="38" r="2.5" fill="#1F2937" />
          <circle cx="39.8" cy="38" r="2.5" fill="#1F2937" />
          <circle cx="26.6" cy="37" r="0.9" fill="#FFF" />
          <circle cx="40.6" cy="37" r="0.9" fill="#FFF" />
          <path d="M28 46 Q32 50 36 46" stroke="#9D174D" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'flask': // Ciencia
      return (
        <svg viewBox="0 0 64 64" style={s} className={className} aria-hidden="true">
          <circle cx="38" cy="11" r="3" fill="#86EFAC" />
          <circle cx="28" cy="8" r="2.2" fill="#4ADE80" />
          <path d="M25 14 H39 V25 L52 47 C54 51, 51 56, 46 56 H18 C13 56, 10 51, 12 47 L25 25 Z" fill="#58CC02" stroke="#2D7A00" strokeWidth="3" strokeLinejoin="round" />
          <rect x="22" y="12" width="20" height="5" rx="2.5" fill="#BBF7D0" stroke="#2D7A00" strokeWidth="2.5" />
          <circle cx="25" cy="40" r="5" fill="#FFF" />
          <circle cx="39" cy="40" r="5" fill="#FFF" />
          <circle cx="25.8" cy="40" r="2.6" fill="#1F2937" />
          <circle cx="39.8" cy="40" r="2.6" fill="#1F2937" />
          <circle cx="26.7" cy="38.8" r="1" fill="#FFF" />
          <circle cx="40.7" cy="38.8" r="1" fill="#FFF" />
          <path d="M28 48 Q32 52 36 48" stroke="#14532D" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'globe': // Geografía
      return (
        <svg viewBox="0 0 64 64" style={s} className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="23" fill="#1CB0F6" stroke="#0369A1" strokeWidth="3" />
          <path d="M16 24 C20 18, 28 19, 27 26 C26 30, 18 33, 15 29 Z" fill="#58CC02" />
          <path d="M36 16 C43 16, 51 22, 49 29 C46 33, 39 30, 38 24 Z" fill="#58CC02" />
          <path d="M38 40 C44 39, 49 44, 46 49 C42 52, 36 49, 36 44 Z" fill="#58CC02" />
          <circle cx="24" cy="33" r="5" fill="#FFF" />
          <circle cx="40" cy="33" r="5" fill="#FFF" />
          <circle cx="25" cy="33" r="2.6" fill="#0F172A" />
          <circle cx="41" cy="33" r="2.6" fill="#0F172A" />
          <circle cx="25.8" cy="31.8" r="1" fill="#FFF" />
          <circle cx="41.8" cy="31.8" r="1" fill="#FFF" />
          <path d="M27 42 Q32 47 37 42" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'ball': // Deportes
      return (
        <svg viewBox="0 0 64 64" style={s} className={className} aria-hidden="true">
          <circle cx="32" cy="33" r="22" fill="#FF9600" stroke="#C2410C" strokeWidth="3" />
          <path d="M14 23 H50" stroke="#FFF" strokeWidth="4" strokeLinecap="round" />
          <path d="M14 23 H50" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="34" r="5" fill="#FFF" />
          <circle cx="40" cy="34" r="5" fill="#FFF" />
          <circle cx="25" cy="34" r="2.6" fill="#1F2937" />
          <circle cx="41" cy="34" r="2.6" fill="#1F2937" />
          <circle cx="25.8" cy="32.8" r="1" fill="#FFF" />
          <circle cx="41.8" cy="32.8" r="1" fill="#FFF" />
          <path d="M26 43 Q32 48 38 43" stroke="#7C2D12" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'headphones': // Música & Pop
      return (
        <svg viewBox="0 0 64 64" style={s} className={className} aria-hidden="true">
          <path d="M14 34 C14 18, 22 12, 32 12 C42 12, 50 18, 50 34" stroke="#0F766E" strokeWidth="5" fill="none" strokeLinecap="round" />
          <rect x="8" y="30" width="9" height="16" rx="4.5" fill="#14B8A6" stroke="#0F766E" strokeWidth="2.5" />
          <rect x="47" y="30" width="9" height="16" rx="4.5" fill="#14B8A6" stroke="#0F766E" strokeWidth="2.5" />
          <circle cx="32" cy="38" r="17" fill="#00CD9C" stroke="#0F766E" strokeWidth="3" />
          <circle cx="26" cy="36" r="4.5" fill="#FFF" />
          <circle cx="38" cy="36" r="4.5" fill="#FFF" />
          <circle cx="26.8" cy="36" r="2.4" fill="#1F2937" />
          <circle cx="38.8" cy="36" r="2.4" fill="#1F2937" />
          <circle cx="27.6" cy="35" r="0.9" fill="#FFF" />
          <circle cx="39.6" cy="35" r="0.9" fill="#FFF" />
          <path d="M27 44 Q32 48 37 44" stroke="#0F766E" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'palette': // Arte & Literatura
      return (
        <svg viewBox="0 0 64 64" style={s} className={className} aria-hidden="true">
          <path d="M32 11 C46 11, 55 20, 55 32 C55 43, 46 49, 39 48 C35 47, 35 53, 30 54 C19 55, 9 45, 9 33 C9 20, 19 11, 32 11 Z" fill="#FF4B4B" stroke="#B91C1C" strokeWidth="3" />
          <circle cx="21" cy="22" r="3.5" fill="#FACC15" />
          <circle cx="32" cy="18" r="3.5" fill="#38BDF8" />
          <circle cx="43" cy="22" r="3.5" fill="#4ADE80" />
          <circle cx="25" cy="35" r="4.8" fill="#FFF" />
          <circle cx="39" cy="35" r="4.8" fill="#FFF" />
          <circle cx="25.8" cy="35" r="2.5" fill="#1F2937" />
          <circle cx="39.8" cy="35" r="2.5" fill="#1F2937" />
          <circle cx="26.7" cy="34" r="1" fill="#FFF" />
          <circle cx="40.7" cy="34" r="1" fill="#FFF" />
          <path d="M28 43 Q32 46 36 43" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'crown': // Golden Crown
      return (
        <svg viewBox="0 0 64 64" style={s} className={className} aria-hidden="true">
          <path d="M10 46 L14 20 L25 32 L32 14 L39 32 L50 20 L54 46 Z" fill="#FFC800" stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
          <rect x="12" y="45" width="40" height="8" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
          <circle cx="32" cy="14" r="3.8" fill="#EF4444" stroke="#B45309" strokeWidth="2" />
          <circle cx="14" cy="20" r="3.2" fill="#38BDF8" stroke="#B45309" strokeWidth="2" />
          <circle cx="50" cy="20" r="3.2" fill="#4ADE80" stroke="#B45309" strokeWidth="2" />
        </svg>
      );

    case 'owl': // Cultura & Mundo
    default:
      return (
        <svg viewBox="0 0 64 64" style={s} className={className} aria-hidden="true">
          <path d="M14 20 L22 12 L27 18 H37 L42 12 L50 20 V42 C50 51, 42 56, 32 56 C22 56, 14 51, 14 42 Z" fill="#CE82FF" stroke="#7E22CE" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="32" cy="45" rx="11" ry="8" fill="#F3E8FF" />
          <circle cx="24" cy="31" r="7" fill="#FFF" stroke="#7E22CE" strokeWidth="2" />
          <circle cx="40" cy="31" r="7" fill="#FFF" stroke="#7E22CE" strokeWidth="2" />
          <circle cx="25" cy="31" r="3.5" fill="#1E1B4B" />
          <circle cx="39" cy="31" r="3.5" fill="#1E1B4B" />
          <circle cx="26.2" cy="29.6" r="1.2" fill="#FFF" />
          <circle cx="40.2" cy="29.6" r="1.2" fill="#FFF" />
          <polygon points="32,35 28,40 36,40" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
  }
}

function SpeciesBody({ species, color, shade, tint, hasHat }) {
  switch (species) {
    case 'cat':
      return (
        <g>
          <polygon points="24,42 22,20 40,34" fill={color} stroke={shade} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="76,42 78,20 60,34" fill={color} stroke={shade} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="26,38 25,26 35,34" fill="#FDA4AF" />
          <polygon points="74,38 75,26 65,34" fill="#FDA4AF" />
          <ellipse cx="50" cy="60" rx="29" ry="27" fill={color} stroke={shade} strokeWidth="3.2" />
          <ellipse cx="50" cy="72" rx="15" ry="11" fill={tint} opacity="0.8" />
          <path d="M16 58 L28 60 M16 64 L28 64 M84 58 L72 60 M84 64 L72 64" stroke={shade} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );

    case 'fox':
      return (
        <g>
          <polygon points="22,45 19,17 42,35" fill={color} stroke={shade} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="78,45 81,17 58,35" fill={color} stroke={shade} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="21,28 19,17 29,24" fill="#1E293B" />
          <polygon points="79,28 81,17 71,24" fill="#1E293B" />
          <path d="M21 58 C21 40, 34 32, 50 32 C66 32, 79 40, 79 58 C79 76, 65 86, 50 86 C35 86, 21 76, 21 58 Z" fill={color} stroke={shade} strokeWidth="3.2" />
          <path d="M23 62 Q36 58 50 74 Q64 58 77 62 C76 76, 64 85, 50 85 C36 85, 24 76, 23 62 Z" fill="#FFFDF7" />
        </g>
      );

    case 'bear':
      return (
        <g>
          <circle cx="27" cy="34" r="11" fill={color} stroke={shade} strokeWidth="3" />
          <circle cx="73" cy="34" r="11" fill={color} stroke={shade} strokeWidth="3" />
          <circle cx="27" cy="34" r="5.5" fill={tint} />
          <circle cx="73" cy="34" r="5.5" fill={tint} />
          <circle cx="50" cy="60" r="29" fill={color} stroke={shade} strokeWidth="3.2" />
          <ellipse cx="50" cy="68" rx="14" ry="10.5" fill={tint} />
          <ellipse cx="50" cy="63" rx="5" ry="3.5" fill="#1E293B" />
        </g>
      );

    case 'frog':
      return (
        <g>
          <circle cx="33" cy="40" r="12" fill={color} stroke={shade} strokeWidth="3" />
          <circle cx="67" cy="40" r="12" fill={color} stroke={shade} strokeWidth="3" />
          <ellipse cx="50" cy="63" rx="31" ry="24" fill={color} stroke={shade} strokeWidth="3.2" />
          <ellipse cx="50" cy="73" rx="20" ry="10" fill={tint} opacity="0.85" />
        </g>
      );

    case 'robot':
      return (
        <g>
          {!hasHat && (
            <>
              <line x1="50" y1="33" x2="50" y2="18" stroke={shade} strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="50" cy="15" r="5" fill="#FFC800" stroke={shade} strokeWidth="2.5" />
            </>
          )}
          <rect x="14" y="50" width="8" height="16" rx="4" fill={shade} />
          <rect x="78" y="50" width="8" height="16" rx="4" fill={shade} />
          <rect x="20" y="33" width="60" height="52" rx="17" fill={color} stroke={shade} strokeWidth="3.2" />
          <rect x="27" y="42" width="46" height="33" rx="11" fill="#0F172A" opacity="0.86" />
        </g>
      );

    case 'ghost':
      return (
        <g>
          <path
            d="M23 58 C23 38, 34 30, 50 30 C66 30, 77 38, 77 58 V84 C72 80, 67 86, 62 82 C57 78, 54 86, 50 86 C46 86, 43 78, 38 82 C33 86, 28 80, 23 84 Z"
            fill={color}
            stroke={shade}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <ellipse cx="36" cy="42" rx="4" ry="7" fill="#FFF" opacity="0.32" transform="rotate(-24 36 42)" />
        </g>
      );

    case 'blob':
      return (
        <g>
          <path
            d="M50 26 C64 26, 80 44, 80 64 C80 79, 68 87, 50 87 C32 87, 20 79, 20 64 C20 44, 36 26, 50 26 Z"
            fill={color}
            stroke={shade}
            strokeWidth="3.2"
          />
          <ellipse cx="37" cy="42" rx="5" ry="9" fill="#FFF" opacity="0.34" transform="rotate(-28 37 42)" />
          <ellipse cx="50" cy="76" rx="17" ry="7" fill={tint} opacity="0.55" />
        </g>
      );

    case 'owl':
    default:
      return (
        <g>
          <path d="M23 44 L22 25 L38 35 Z" fill={color} stroke={shade} strokeWidth="3" strokeLinejoin="round" />
          <path d="M77 44 L78 25 L62 35 Z" fill={color} stroke={shade} strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="50" cy="60" rx="29" ry="27" fill={color} stroke={shade} strokeWidth="3.2" />
          <ellipse cx="50" cy="73" rx="17" ry="12" fill={tint} />
          <path d="M40 72 Q44 76 48 72 M52 72 Q56 76 60 72" stroke={shade} strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.55" />
        </g>
      );
  }
}

function FaceLayer({ face, species }) {
  const isRobot = species === 'robot';
  const isOwl = species === 'owl';
  const eyeY = species === 'frog' ? 45 : 54;
  const mouthY = species === 'frog' ? 66 : 67;
  const pupilColor = isRobot ? '#38BDF8' : '#1E293B';
  const lineColor = isRobot ? '#38BDF8' : '#1E293B';

  const renderMouth = () => {
    if (isOwl) {
      return (
        <polygon
          points={`50,${mouthY - 6} 44,${mouthY + 1} 56,${mouthY + 1}`}
          fill="#FFC800"
          stroke="#B45309"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      );
    }
    if (face === 'hyped') {
      return (
        <g>
          <path d={`M41 ${mouthY - 2} Q50 ${mouthY + 11} 59 ${mouthY - 2} Z`} fill="#991B1B" stroke={lineColor} strokeWidth="2.4" strokeLinejoin="round" />
          <path d={`M45 ${mouthY + 4} Q50 ${mouthY + 1} 55 ${mouthY + 4}`} fill="#FB7185" />
        </g>
      );
    }
    if (face === 'sleepy') {
      return <ellipse cx="50" cy={mouthY + 1} rx="3.5" ry="4" fill={lineColor} />;
    }
    if (face === 'cool') {
      return <path d={`M44 ${mouthY} Q52 ${mouthY + 5} 58 ${mouthY - 2}`} stroke={lineColor} strokeWidth="3" strokeLinecap="round" fill="none" />;
    }
    if (face === 'wink') {
      return (
        <g>
          <path d={`M43 ${mouthY - 1} Q50 ${mouthY + 6} 57 ${mouthY - 1}`} stroke={lineColor} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d={`M48 ${mouthY + 3} Q51 ${mouthY + 9} 54 ${mouthY + 2}`} fill="#FB7185" stroke={lineColor} strokeWidth="1.6" />
        </g>
      );
    }
    return <path d={`M42 ${mouthY - 1} Q50 ${mouthY + 7} 58 ${mouthY - 1}`} stroke={lineColor} strokeWidth="3" strokeLinecap="round" fill="none" />;
  };

  return (
    <g>
      {face === 'sleepy' ? (
        <>
          <path d={`M31 ${eyeY} Q38 ${eyeY + 6} 45 ${eyeY}`} stroke={lineColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d={`M55 ${eyeY} Q62 ${eyeY + 6} 69 ${eyeY}`} stroke={lineColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      ) : face === 'star' ? (
        <>
          <circle cx="38" cy={eyeY} r="8.5" fill={isRobot ? '#1E293B' : '#FFF'} />
          <circle cx="62" cy={eyeY} r="8.5" fill={isRobot ? '#1E293B' : '#FFF'} />
          <polygon points={`38,${eyeY - 6} 40,${eyeY - 2} 44,${eyeY} 40,${eyeY + 2} 38,${eyeY + 6} 36,${eyeY + 2} 32,${eyeY} 36,${eyeY - 2}`} fill="#FFC800" stroke="#B45309" strokeWidth="1.2" />
          <polygon points={`62,${eyeY - 6} 64,${eyeY - 2} 68,${eyeY} 64,${eyeY + 2} 62,${eyeY + 6} 60,${eyeY + 2} 56,${eyeY} 60,${eyeY - 2}`} fill="#FFC800" stroke="#B45309" strokeWidth="1.2" />
        </>
      ) : face === 'wink' ? (
        <>
          <circle cx="38" cy={eyeY} r="8" fill={isRobot ? '#1E293B' : '#FFF'} />
          <circle cx="39.5" cy={eyeY} r="4.4" fill={pupilColor} />
          <circle cx="41" cy={eyeY - 2} r="1.7" fill="#FFF" />
          <path d={`M55 ${eyeY + 1} Q62 ${eyeY - 6} 69 ${eyeY + 1}`} stroke={lineColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      ) : face === 'cool' ? (
        <>
          <circle cx="38" cy={eyeY} r="8" fill={isRobot ? '#1E293B' : '#FFF'} />
          <circle cx="62" cy={eyeY} r="8" fill={isRobot ? '#1E293B' : '#FFF'} />
          <circle cx="39.5" cy={eyeY + 1} r="4.2" fill={pupilColor} />
          <circle cx="63.5" cy={eyeY + 1} r="4.2" fill={pupilColor} />
          <path d={`M29 ${eyeY - 3} H47 M53 ${eyeY - 3} H71`} stroke={lineColor} strokeWidth="3.2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="38" cy={eyeY} r={face === 'hyped' ? 9 : 8} fill={isRobot ? '#1E293B' : '#FFF'} />
          <circle cx="62" cy={eyeY} r={face === 'hyped' ? 9 : 8} fill={isRobot ? '#1E293B' : '#FFF'} />
          <circle cx="39.2" cy={eyeY} r={face === 'hyped' ? 5 : 4.4} fill={pupilColor} />
          <circle cx="63.2" cy={eyeY} r={face === 'hyped' ? 5 : 4.4} fill={pupilColor} />
          <circle cx="40.8" cy={eyeY - 2} r="1.8" fill="#FFF" />
          <circle cx="64.8" cy={eyeY - 2} r="1.8" fill="#FFF" />
        </>
      )}
      {renderMouth()}
    </g>
  );
}

function GlassesLayer({ glasses, species }) {
  if (!glasses || glasses === 'none') return null;
  const eyeY = species === 'frog' ? 45 : 54;

  switch (glasses) {
    case 'shades':
      return (
        <g>
          <rect x="26" y={eyeY - 7} width="21" height="14" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <rect x="53" y={eyeY - 7} width="21" height="14" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <line x1="47" y1={eyeY - 2} x2="53" y2={eyeY - 2} stroke="#0F172A" strokeWidth="3" />
          <line x1="30" y1={eyeY - 3} x2="36" y2={eyeY + 3} stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
          <line x1="57" y1={eyeY - 3} x2="63" y2={eyeY + 3} stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
        </g>
      );
    case 'nerd':
      return (
        <g>
          <circle cx="38" cy={eyeY} r="10.5" fill="rgba(255,255,255,0.18)" stroke="#1E293B" strokeWidth="3" />
          <circle cx="62" cy={eyeY} r="10.5" fill="rgba(255,255,255,0.18)" stroke="#1E293B" strokeWidth="3" />
          <line x1="48.5" y1={eyeY} x2="51.5" y2={eyeY} stroke="#1E293B" strokeWidth="3" />
        </g>
      );
    case 'visor':
      return (
        <g>
          <rect x="24" y={eyeY - 7} width="52" height="14" rx="7" fill="#06B6D4" fillOpacity="0.82" stroke="#0E7490" strokeWidth="2.5" />
          <line x1="30" y1={eyeY - 2} x2="68" y2={eyeY - 2} stroke="#ECFEFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
        </g>
      );
    case 'blush':
      return (
        <g>
          <ellipse cx="29" cy={eyeY + 10} rx="6" ry="3.5" fill="#FB7185" opacity="0.68" />
          <ellipse cx="71" cy={eyeY + 10} rx="6" ry="3.5" fill="#FB7185" opacity="0.68" />
        </g>
      );
    default:
      return null;
  }
}

function HatLayer({ hat }) {
  if (!hat || hat === 'none') return null;

  switch (hat) {
    case 'crown':
      return (
        <g>
          <path d="M31 33 L33 14 L43 24 L50 11 L57 24 L67 14 L69 33 Z" fill="#FFC800" stroke="#B45309" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="50" cy="11" r="3" fill="#EF4444" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="33" cy="14" r="2.4" fill="#38BDF8" stroke="#B45309" strokeWidth="1.4" />
          <circle cx="67" cy="14" r="2.4" fill="#4ADE80" stroke="#B45309" strokeWidth="1.4" />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d="M18 54 C18 23, 30 16, 50 16 C70 16, 82 23, 82 54" stroke="#1E293B" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M22 30 C32 18, 68 18, 78 30" stroke="#38BDF8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <rect x="11" y="45" width="11" height="20" rx="5.5" fill="#8B5CF6" stroke="#1E293B" strokeWidth="2.6" />
          <rect x="78" y="45" width="11" height="20" rx="5.5" fill="#8B5CF6" stroke="#1E293B" strokeWidth="2.6" />
          <line x1="15" y1="50" x2="15" y2="60" stroke="#34D399" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="85" y1="50" x2="85" y2="60" stroke="#34D399" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M24 35 C24 18, 36 14, 50 14 C64 14, 76 18, 76 35 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.8" />
          <path d="M22 34 Q50 28 84 36 Q70 40 22 36 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="50" cy="24" r="5" fill="#FFF" />
        </g>
      );
    case 'wizard':
      return (
        <g>
          <ellipse cx="50" cy="34" rx="33" ry="6.5" fill="#4338CA" stroke="#1E1B4B" strokeWidth="2.6" />
          <path d="M31 33 L48 5 L69 33 Z" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M33 30 Q50 26 67 30" stroke="#FFC800" strokeWidth="4" fill="none" />
          <circle cx="48" cy="18" r="2.5" fill="#FDE047" />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <circle cx="50" cy="12" r="6" fill="#FDE68A" stroke="#B45309" strokeWidth="2.4" />
          <path d="M24 35 C25 18, 36 14, 50 14 C64 14, 75 18, 76 35 Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.8" />
          <rect x="22" y="29" width="56" height="9" rx="4.5" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.6" />
        </g>
      );
    case 'viking':
      return (
        <g>
          <path d="M25 32 C14 28, 12 16, 20 11 C19 18, 22 22, 29 24 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.4" />
          <path d="M75 32 C86 28, 88 16, 80 11 C81 18, 78 22, 71 24 Z" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.4" />
          <path d="M26 35 C26 19, 36 14, 50 14 C64 14, 74 19, 74 35 Z" fill="#94A3B8" stroke="#334155" strokeWidth="2.8" />
          <rect x="24" y="30" width="52" height="6.5" rx="3" fill="#F59E0B" stroke="#92400E" strokeWidth="2.2" />
        </g>
      );
    case 'grad':
      return (
        <g>
          <rect x="33" y="26" width="34" height="10" rx="3" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" />
          <polygon points="50,12 80,23 50,33 20,23" fill="#334155" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M72 25 V39" stroke="#FFC800" strokeWidth="3" strokeLinecap="round" />
          <circle cx="72" cy="40" r="3" fill="#FFC800" />
        </g>
      );
    case 'halo':
      return (
        <ellipse
          cx="50"
          cy="15"
          rx="20"
          ry="5.5"
          fill="none"
          stroke="#FDE047"
          strokeWidth="4.5"
          style={{ filter: 'drop-shadow(0 0 4px #FACC15)' }}
        />
      );
    default:
      return null;
  }
}

export function PlayerAvatar({ avatar, size = 44, className = '' }) {
  const uid = useId();
  const cfg = normalizeAvatar(avatar);
  const bgMeta = AVATAR_BGS.find((b) => b.id === cfg.bg) || AVATAR_BGS[0];
  const colorMeta = AVATAR_COLORS.find((c) => c.id === cfg.color) || AVATAR_COLORS[0];
  const gradId = `av-bg-${uid.replace(/:/g, '')}`;
  const clipId = `av-clip-${uid.replace(/:/g, '')}`;

  return (
    <span
      className={`player-avatar-badge ${className}`}
      style={{
        width: size,
        height: size,
        boxShadow: `0 3px 0 ${bgMeta.ring}`,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block' }}>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={bgMeta.from} />
            <stop offset="100%" stopColor={bgMeta.to} />
          </linearGradient>
          <clipPath id={clipId}>
            <circle cx="50" cy="50" r="47" />
          </clipPath>
        </defs>

        <circle cx="50" cy="50" r="47" fill={`url(#${gradId})`} />

        <g clipPath={`url(#${clipId})`}>
          {cfg.bg === 'galaxy' && (
            <g fill="#FFF" opacity="0.7">
              <circle cx="18" cy="22" r="2" />
              <circle cx="82" cy="26" r="1.8" />
              <circle cx="24" cy="78" r="1.5" />
              <circle cx="78" cy="74" r="2.1" />
            </g>
          )}
          <SpeciesBody
            species={cfg.species}
            color={colorMeta.id}
            shade={colorMeta.shade}
            tint={colorMeta.tint}
            hasHat={cfg.hat !== 'none'}
          />
          <FaceLayer face={cfg.face} species={cfg.species} />
          <GlassesLayer glasses={cfg.glasses} species={cfg.species} />
          <HatLayer hat={cfg.hat} />
        </g>

        <circle cx="50" cy="50" r="47" fill="none" stroke="#FFFFFF" strokeWidth="4" />
      </svg>
    </span>
  );
}
