import React, { useEffect, useState, useRef } from 'react';
import { CategoryMascot } from './Mascots';
import { sound } from '../utils/sound';

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export function SpinWheel({
  t,
  lang,
  categories,
  enabledCategories,
  wheelResult,
  isMyTurn,
  isSpinning,
  onSpin,
}) {
  const [rotation, setRotation] = useState(0);
  const lastNonceRef = useRef(isSpinning ? 0 : wheelResult?.spinNonce || 0);

  const wedges = [...enabledCategories, 'CROWN'];
  const total = wedges.length;
  const sliceAngle = 360 / total;

  useEffect(() => {
    if (!isSpinning || !wheelResult || wheelResult.spinNonce === lastNonceRef.current) return;
    lastNonceRef.current = wheelResult.spinNonce;

    const targetCenterAngle = wheelResult.wedgeIndex * sliceAngle + sliceAngle / 2;
    // Rotate wheel clockwise so targetCenterAngle lands at 0deg (top pointer)
    setRotation((prev) => {
      const currentMod = ((prev % 360) + 360) % 360;
      const desiredMod = (360 - targetCenterAngle) % 360;
      let delta = desiredMod - currentMod;
      if (delta < 0) delta += 360;
      const fullSpins = 5 * 360;
      return prev + fullSpins + delta;
    });

    // Subtle decelerating tick audio while wheel spins
    const tickTimes = [120, 240, 380, 540, 720, 930, 1180, 1470, 1810, 2200, 2650, 3050];
    const timers = tickTimes.map((ms) => setTimeout(() => sound.playTick(), ms));
    return () => timers.forEach(clearTimeout);
  }, [isSpinning, wheelResult, sliceAngle]);

  const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));

  return (
    <div className="wheel-stage">
      {/* Top glossy pointer */}
      <div className="wheel-pointer" aria-hidden="true">
        <svg viewBox="0 0 44 50" width="42" height="48">
          <path
            d="M22 48 L4 14 C2 8, 7 2, 14 2 H30 C37 2, 42 8, 40 14 Z"
            fill="#FF4B4B"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="14" r="5" fill="#FFF" />
        </svg>
      </div>

      <div className="wheel-rim">
        <div
          className="wheel-rotator"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning
              ? 'transform 3.25s cubic-bezier(0.14, 0.84, 0.22, 1)'
              : 'none',
          }}
        >
          <svg viewBox="0 0 400 400" className="wheel-svg">
            {wedges.map((wedgeId, idx) => {
              const start = idx * sliceAngle;
              const end = start + sliceAngle;
              const mid = start + sliceAngle / 2;
              const isCrown = wedgeId === 'CROWN';
              const cat = catMap[wedgeId];
              const fill = isCrown ? '#FFC800' : cat?.color || '#58CC02';
              const iconPos = polarToCartesian(200, 200, 126, mid);
              const labelPos = polarToCartesian(200, 200, 166, mid);

              return (
                <g key={`${wedgeId}-${idx}`}>
                  <path
                    d={describeSlice(200, 200, 194, start, end)}
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth="4"
                  />
                  {/* Label near outer arc */}
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    fill={isCrown ? '#78350F' : '#FFFFFF'}
                    fontSize={total > 7 ? '10.5' : '12'}
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${mid}, ${labelPos.x}, ${labelPos.y})`}
                    style={{ fontFamily: 'Fredoka, Nunito, sans-serif', letterSpacing: '0.02em' }}
                  >
                    {isCrown
                      ? t.crownWedge
                      : (cat?.names?.[lang] || cat?.names?.es || wedgeId).slice(0, 11)}
                  </text>
                  {/* Mascot badge inside wedge */}
                  <foreignObject
                    x={iconPos.x - 24}
                    y={iconPos.y - 24}
                    width="48"
                    height="48"
                    transform={`rotate(${mid}, ${iconPos.x}, ${iconPos.y})`}
                  >
                    <div className="wheel-mascot-slot">
                      <CategoryMascot type={isCrown ? 'crown' : cat?.mascot || 'owl'} size={40} />
                    </div>
                  </foreignObject>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Center Pushable Hub */}
        <button
          type="button"
          className={`wheel-center-btn ${isMyTurn && !isSpinning ? 'can-spin' : ''}`}
          disabled={!isMyTurn || isSpinning}
          onClick={() => {
            sound.playClick();
            onSpin();
          }}
        >
          <span>{isSpinning ? '✨' : isMyTurn ? t.spinWheel : '⏳'}</span>
        </button>
      </div>
    </div>
  );
}
