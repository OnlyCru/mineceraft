import React from 'react';

function gaussianY(x, mean, stdDev) {
  const z = (x - mean) / Math.max(1, stdDev);
  return Math.exp(-0.5 * z * z);
}

export function GaussianChart({ t, score, maxScore = 10000, mean = 5400, stdDev = 1600, percentile = 50, deltaFromMean = 0 }) {
  const width = 720;
  const height = 270;
  const padLeft = 28;
  const padRight = 28;
  const padTop = 26;
  const axisY = 224;
  const chartW = width - padLeft - padRight;
  const chartH = axisY - padTop;

  const mapX = (val) => padLeft + (Math.max(0, Math.min(maxScore, val)) / maxScore) * chartW;
  const mapY = (normY) => axisY - normY * chartH;

  // Build 120-point smooth Gaussian bell curve path
  const steps = 120;
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const val = (i / steps) * maxScore;
    const x = mapX(val);
    const y = mapY(gaussianY(val, mean, stdDev));
    points.push({ x, y });
  }

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${mapX(maxScore).toFixed(1)} ${axisY} L ${mapX(0).toFixed(1)} ${axisY} Z`;

  const userX = mapX(score);
  const userY = mapY(gaussianY(score, mean, stdDev));
  const meanX = mapX(mean);

  const ticks = [0, 2000, 4000, 6000, 8000, 10000];
  const deltaSign = deltaFromMean >= 0 ? '+' : '';
  const formattedScore = Math.round(score).toLocaleString();
  const formattedDelta = `${deltaSign}${Math.round(deltaFromMean).toLocaleString()} pts`;

  return (
    <div className="gauss-panel">
      {/* Top crisp big score readout + delta vs global average */}
      <div className="gauss-score-header">
        <div className="gauss-big-score">{formattedScore}</div>
        <div className="gauss-delta-col">
          <span className={`gauss-delta ${deltaFromMean >= 0 ? 'pos' : 'neg'}`}>
            {formattedDelta}
          </span>
          <span className="gauss-delta-label">{t.dailyVsAvg}</span>
        </div>
      </div>

      {/* Glowing Neon Gaussian Curve SVG */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="gauss-svg"
        role="img"
        aria-label={`${t.dailyBetterThan} ${percentile}% ${t.dailyOfPlayers}`}
      >
        <defs>
          <linearGradient id="gauss-area-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.44" />
            <stop offset="65%" stopColor="#0EA5E9" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.01" />
          </linearGradient>
          <filter id="gauss-glow" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="pin-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Faint ambient starry dots */}
        <g fill="#7DD3FC" opacity="0.22">
          <circle cx="95" cy="48" r="1.4" />
          <circle cx="220" cy="34" r="1.2" />
          <circle cx="515" cy="44" r="1.5" />
          <circle cx="628" cy="72" r="1.3" />
          <circle cx="160" cy="96" r="1.1" />
        </g>

        {/* Subtle mean vertical dashed guide */}
        <line
          x1={meanX}
          y1={padTop + 6}
          x2={meanX}
          y2={axisY}
          stroke="#7DD3FC"
          strokeWidth="1.5"
          strokeDasharray="4 5"
          opacity="0.32"
        />

        {/* Shaded bell curve fill + glowing cyan curve */}
        <path d={areaPath} fill="url(#gauss-area-grad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#4CE0F5"
          strokeWidth="3.5"
          strokeLinecap="round"
          filter="url(#gauss-glow)"
        />

        {/* Baseline axis */}
        <line x1={padLeft} y1={axisY} x2={width - padRight} y2={axisY} stroke="#334155" strokeWidth="2" />

        {/* X-Axis numeric ticks (auto-hide if overlapping YOU marker) */}
        {ticks.map((tk) => {
          const tx = mapX(tk);
          const tooClose = Math.abs(tx - userX) < 42;
          return (
            <g key={tk} opacity={tooClose ? 0.16 : 0.78}>
              <line x1={tx} y1={axisY} x2={tx} y2={axisY + 7} stroke="#64748B" strokeWidth="1.8" />
              <text
                x={tx}
                y={axisY + 25}
                fill="#94A3B8"
                fontSize="13"
                fontWeight="700"
                textAnchor="middle"
                style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
              >
                {tk === 0 ? '0' : `${tk / 1000}k`}
              </text>
            </g>
          );
        })}

        {/* User Marker Line + Glowing Pink Dot + YOU label */}
        <line
          x1={userX}
          y1={userY}
          x2={userX}
          y2={axisY}
          stroke="#FF3B8D"
          strokeWidth="3.5"
          strokeLinecap="round"
          filter="url(#pin-glow)"
        />
        <circle
          cx={userX}
          cy={userY}
          r="8"
          fill="#FF3B8D"
          stroke="#FFF1F6"
          strokeWidth="2.5"
          filter="url(#pin-glow)"
        />
        <text
          x={userX}
          y={axisY + 26}
          fill="#FF4D94"
          fontSize="15"
          fontWeight="900"
          textAnchor="middle"
          style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', letterSpacing: '0.08em' }}
        >
          {t.dailyYouMarker}
        </text>
      </svg>

      {/* Bottom Glowing Cyan Percentile Headline */}
      <div className="gauss-percentile-banner">
        {t.dailyBetterThan} <strong>{percentile}%</strong> {t.dailyOfPlayers}
      </div>
    </div>
  );
}
