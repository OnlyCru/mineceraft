import React from 'react';

export const CityBackground = React.memo(function CityBackground() {
  return (
    <div className="city-bg-root" aria-hidden="true">
      {/* Sky celestial elements (Sun + Clouds in Light, Moon + Stars in Dark) */}
      <svg className="city-sky-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice">
        {/* Daytime Sun */}
        <g className="sky-day-only">
          <circle cx="1360" cy="130" r="78" fill="#FEF08A" opacity="0.45" />
          <circle cx="1360" cy="130" r="52" fill="#FDE047" opacity="0.88" />
          {/* Fluffy drifting clouds */}
          <g className="cloud-drift-slow" fill="#FFFFFF" opacity="0.88">
            <path d="M120 155 h110 a22 22 0 0 0 0-44 a34 34 0 0 0-64-12 a24 24 0 0 0-46 16 a20 20 0 0 0 0 40 Z" />
            <path d="M980 120 h130 a24 24 0 0 0 0-48 a38 38 0 0 0-72-14 a26 26 0 0 0-58 18 a22 22 0 0 0 0 44 Z" />
          </g>
          <g className="cloud-drift-med" fill="#FFFFFF" opacity="0.72">
            <path d="M510 205 h96 a18 18 0 0 0 0-36 a28 28 0 0 0-54-10 a20 20 0 0 0-42 14 a16 16 0 0 0 0 32 Z" />
            <path d="M1420 235 h92 a18 18 0 0 0 0-36 a26 26 0 0 0-50-8 a18 18 0 0 0-42 12 a16 16 0 0 0 0 32 Z" />
          </g>
        </g>

        {/* Nighttime Moon & Stars */}
        <g className="sky-night-only">
          <circle cx="1360" cy="128" r="74" fill="#38BDF8" opacity="0.1" />
          <path
            d="M1372 86 A44 44 0 1 0 1402 152 A35 35 0 1 1 1372 86 Z"
            fill="#FEF08A"
          />
          <g fill="#E0F2FE" className="stars-twinkle">
            <circle cx="110" cy="90" r="2.2" />
            <circle cx="230" cy="150" r="1.6" />
            <circle cx="340" cy="70" r="2.5" />
            <circle cx="480" cy="135" r="1.8" />
            <circle cx="620" cy="82" r="2.1" />
            <circle cx="770" cy="145" r="1.5" />
            <circle cx="890" cy="68" r="2.4" />
            <circle cx="1040" cy="115" r="1.9" />
            <circle cx="1180" cy="76" r="2.2" />
            <circle cx="1260" cy="175" r="1.6" />
            <circle cx="1495" cy="110" r="2.1" />
            <circle cx="1540" cy="190" r="1.5" />
            <circle cx="165" cy="240" r="1.4" />
            <circle cx="690" cy="220" r="1.7" />
            <circle cx="1120" cy="230" r="1.5" />
          </g>
        </g>
      </svg>

      {/* Panoramic Illustrated 9-Category City Skyline (never vertically cropped on 2K/4K) */}
      <svg
        className="city-skyline-svg"
        viewBox="0 0 1600 440"
        preserveAspectRatio="xMidYMax meet"
      >
        <defs>
          <linearGradient id="cinema-beam" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#F472B6" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beacon-glow" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Full-bleed hills & flanking skyline extending beyond 0..1600 for 2K/4K/ultrawide */}
        <path
          d="M-1200 365 Q-860 300 -520 345 T0 365 Q240 285 480 340 T980 330 T1600 355 Q1900 295 2220 348 T2800 365 V440 H-1200 Z"
          className="city-hill-far"
        />
        <g className="city-silhouette-far">
          {/* Left flanking silhouettes for wide monitors */}
          <rect x="-560" y="210" width="76" height="190" rx="10" />
          <rect x="-460" y="175" width="68" height="225" rx="10" />
          <rect x="-365" y="230" width="84" height="170" rx="10" />
          <rect x="-255" y="185" width="72" height="215" rx="10" />
          <rect x="-155" y="215" width="70" height="185" rx="10" />
          <rect x="-65" y="245" width="62" height="155" rx="8" />
          {/* Core skyline silhouettes */}
          <rect x="75" y="210" width="54" height="190" rx="8" />
          <rect x="270" y="190" width="66" height="210" rx="8" />
          <rect x="545" y="165" width="58" height="235" rx="8" />
          <rect x="735" y="150" width="62" height="250" rx="8" />
          <rect x="945" y="178" width="64" height="222" rx="8" />
          <rect x="1150" y="162" width="58" height="238" rx="8" />
          <rect x="1365" y="195" width="68" height="205" rx="8" />
          {/* Right flanking silhouettes for wide monitors */}
          <rect x="1605" y="232" width="66" height="168" rx="8" />
          <rect x="1695" y="190" width="74" height="210" rx="10" />
          <rect x="1792" y="220" width="78" height="180" rx="10" />
          <rect x="1895" y="175" width="68" height="225" rx="10" />
          <rect x="1988" y="215" width="82" height="185" rx="10" />
          <rect x="2092" y="238" width="72" height="162" rx="10" />
        </g>

        {/* Cinema searchlight beams sweeping behind buildings */}
        <polygon points="912,235 835,45 895,38" fill="url(#cinema-beam)" className="beam-left" />
        <polygon points="948,235 1030,45 972,38" fill="url(#cinema-beam)" className="beam-right" />

        {/* === 1. HISTORIA — Classical Temple & Clocktower (Amber) === */}
        <g className="landmark">
          {/* Clocktower behind temple */}
          <rect x="20" y="175" width="50" height="215" rx="6" fill="#D97706" />
          <polygon points="15,178 45,128 75,178" fill="#B45309" />
          <circle cx="45" cy="205" r="14" fill="#FEF3C7" stroke="#92400E" strokeWidth="3" />
          <path d="M45 205 V197 M45 205 L51 208" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
          {/* Parthenon facade */}
          <rect x="58" y="366" width="128" height="24" rx="4" fill="#FDE68A" />
          <rect x="66" y="274" width="112" height="92" fill="#B45309" />
          {/* Columns */}
          <rect x="72" y="274" width="14" height="92" rx="3" fill="#FEF3C7" />
          <rect x="98" y="274" width="14" height="92" rx="3" fill="#FEF3C7" />
          <rect x="124" y="274" width="14" height="92" rx="3" fill="#FEF3C7" />
          <rect x="150" y="274" width="14" height="92" rx="3" fill="#FEF3C7" />
          {/* Pediment */}
          <polygon points="56,276 122,226 188,276" fill="#F59E0B" stroke="#B45309" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="122" cy="257" r="9" fill="#FEF3C7" />
        </g>

        {/* === 2. ARTE & LITERATURA — Museum & Library Pavilion (Coral Red) === */}
        <g className="landmark">
          <path d="M225 245 A52 46 0 0 1 329 245 Z" fill="#EF4444" />
          <rect x="272" y="180" width="10" height="24" rx="4" fill="#FCA5A5" />
          <circle cx="277" cy="176" r="6" fill="#FFC800" />
          <rect x="210" y="242" width="134" height="148" rx="10" fill="#DC2626" />
          <rect x="218" y="250" width="118" height="140" rx="8" fill="#FF4B4B" />
          {/* Stained-glass arch window */}
          <path d="M250 326 V282 A27 27 0 0 1 304 282 V326 Z" fill="#FEF08A" />
          <path d="M250 282 A27 27 0 0 1 277 255 V326 H250 Z" fill="#38BDF8" opacity="0.65" />
          <path d="M277 255 A27 27 0 0 1 304 282 V326 H277 Z" fill="#F472B6" opacity="0.6" />
          <line x1="277" y1="255" x2="277" y2="326" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="250" y1="294" x2="304" y2="294" stroke="#FFFFFF" strokeWidth="3" />
          {/* Side windows */}
          <rect x="226" y="274" width="14" height="30" rx="7" className="city-window-warm" />
          <rect x="314" y="274" width="14" height="30" rx="7" className="city-window-warm" />
          {/* Book terrace trim */}
          <rect x="228" y="344" width="98" height="12" rx="6" fill="#FEE2E2" />
        </g>

        {/* === 3. CIENCIA — Observatory Dome & Bio-Lab Tower (Duolingo Green) === */}
        <g className="landmark">
          {/* Tall lab tower */}
          <rect x="366" y="182" width="76" height="208" rx="12" fill="#46A302" />
          <rect x="374" y="190" width="60" height="200" rx="8" fill="#58CC02" />
          {/* Glowing laboratory windows */}
          <rect x="386" y="208" width="36" height="18" rx="6" className="city-window-mint" />
          <rect x="386" y="238" width="36" height="18" rx="6" className="city-window-mint" />
          <rect x="386" y="268" width="36" height="18" rx="6" className="city-window-mint" />
          {/* Rooftop Atom emblem */}
          <circle cx="404" cy="150" r="8" fill="#BBF7D0" />
          <ellipse cx="404" cy="150" rx="22" ry="9" fill="none" stroke="#86EFAC" strokeWidth="3" transform="rotate(30 404 150)" />
          <ellipse cx="404" cy="150" rx="22" ry="9" fill="none" stroke="#86EFAC" strokeWidth="3" transform="rotate(-30 404 150)" />
          {/* Observatory Dome */}
          <rect x="434" y="294" width="110" height="96" rx="10" fill="#E7F9D7" stroke="#46A302" strokeWidth="4" />
          <path d="M442 296 A47 47 0 0 1 536 296 Z" fill="#58CC02" stroke="#46A302" strokeWidth="4" />
          {/* Telescope peeking out */}
          <rect x="498" y="230" width="36" height="14" rx="5" fill="#1E293B" transform="rotate(-36 498 230)" />
          <circle cx="489" cy="340" r="18" fill="#46A302" />
          <circle cx="489" cy="340" r="11" className="city-window-mint" />
        </g>

        {/* === 4. PC & GAMING — Neon Arcade & Esports Tower (Violet) === */}
        <g className="landmark">
          {/* Twin Antennas */}
          <line x1="600" y1="158" x2="600" y2="112" stroke="#A78BFA" strokeWidth="4" strokeLinecap="round" />
          <circle cx="600" cy="108" r="6" fill="#34D399" />
          <line x1="654" y1="158" x2="654" y2="128" stroke="#A78BFA" strokeWidth="4" strokeLinecap="round" />
          <circle cx="654" cy="124" r="5" fill="#F472B6" />
          {/* Tower body */}
          <rect x="572" y="156" width="110" height="234" rx="14" fill="#6D28D9" />
          <rect x="580" y="164" width="94" height="226" rx="10" fill="#8B5CF6" />
          {/* RGB Neon strips */}
          <rect x="580" y="182" width="94" height="6" fill="#34D399" />
          <rect x="580" y="252" width="94" height="6" fill="#38BDF8" />
          {/* Giant Gamepad Billboard */}
          <rect x="590" y="198" width="74" height="44" rx="14" fill="#1E1B4B" stroke="#C4B5FD" strokeWidth="3" />
          <path d="M606 220 h14 M613 213 v14" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="642" cy="215" r="4" fill="#F472B6" />
          <circle cx="650" cy="224" r="4" fill="#34D399" />
          {/* Pixel Windows */}
          <g className="city-window-neon">
            <rect x="594" y="272" width="18" height="18" rx="4" />
            <rect x="618" y="272" width="18" height="18" rx="4" />
            <rect x="642" y="272" width="18" height="18" rx="4" />
            <rect x="594" y="302" width="18" height="18" rx="4" />
            <rect x="618" y="302" width="18" height="18" rx="4" />
            <rect x="642" y="302" width="18" height="18" rx="4" />
            <rect x="594" y="332" width="66" height="16" rx="6" />
          </g>
        </g>

        {/* === 5. CULTURA & MUNDO — Central Trivia Castle & Owl Spire (Lavender) === */}
        <g className="landmark">
          <polygon points="722,190 765,118 808,190" fill="#9333EA" />
          <circle cx="765" cy="112" r="9" fill="#FFC800" />
          <rect x="716" y="188" width="98" height="202" rx="10" fill="#A855F7" />
          <rect x="724" y="196" width="82" height="194" rx="8" fill="#CE82FF" />
          {/* Decorative archway & rosette */}
          <circle cx="765" cy="236" r="22" fill="#FFF" opacity="0.92" />
          <circle cx="757" cy="234" r="5" fill="#4C1D95" />
          <circle cx="773" cy="234" r="5" fill="#4C1D95" />
          <polygon points="765,238 761,244 769,244" fill="#F59E0B" />
          <path d="M740 390 V318 A25 25 0 0 1 790 318 V390 Z" fill="#581C87" opacity="0.45" />
          <rect x="738" y="274" width="18" height="24" rx="9" className="city-window-warm" />
          <rect x="774" y="274" width="18" height="24" rx="9" className="city-window-warm" />
        </g>

        {/* === 6. CINE & SERIES — Retro Cinema Palace (Hot Pink) === */}
        <g className="landmark">
          {/* Giant Film Reel on roof */}
          <circle cx="930" cy="206" r="28" fill="#9D174D" stroke="#FBCFE8" strokeWidth="4" />
          <circle cx="930" cy="206" r="7" fill="#FEF08A" />
          <circle cx="930" cy="188" r="5" fill="#FBCFE8" />
          <circle cx="930" cy="224" r="5" fill="#FBCFE8" />
          <circle cx="912" cy="206" r="5" fill="#FBCFE8" />
          <circle cx="948" cy="206" r="5" fill="#FBCFE8" />
          {/* Main theater facade */}
          <rect x="854" y="232" width="152" height="158" rx="12" fill="#BE185D" />
          <rect x="862" y="240" width="136" height="150" rx="8" fill="#EC4899" />
          {/* Glowing Marquee Sign */}
          <rect x="872" y="256" width="116" height="40" rx="10" fill="#FEF9C3" stroke="#F59E0B" strokeWidth="4" />
          <rect x="886" y="271" width="88" height="10" rx="5" fill="#BE185D" opacity="0.7" />
          {/* Awning & ticket doors */}
          <path d="M862 316 H998 L990 332 H870 Z" fill="#FDE047" />
          <rect x="888" y="338" width="26" height="52" rx="6" fill="#831843" />
          <rect x="946" y="338" width="26" height="52" rx="6" fill="#831843" />
          <rect x="920" y="344" width="20" height="46" rx="4" className="city-window-warm" />
        </g>

        {/* === 7. GEOGRAFÍA — World Globe Tower & Lighthouse (Sky Blue) === */}
        <g className="landmark">
          {/* Lighthouse light beam */}
          <polygon points="1090,152 1240,104 1240,196" fill="url(#beacon-glow)" />
          {/* Tower */}
          <path d="M1050 390 L1064 198 H1116 L1130 390 Z" fill="#0284C7" />
          <path d="M1058 390 L1070 206 H1110 L1122 390 Z" fill="#1CB0F6" />
          {/* White lighthouse stripes */}
          <polygon points="1067,250 1113,250 1115,274 1065,274" fill="#E0F2FE" />
          <polygon points="1062,318 1118,318 1120,342 1060,342" fill="#E0F2FE" />
          {/* Crown Globe on top */}
          <circle cx="1090" cy="166" r="32" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M1070 158 C1078 148, 1090 152, 1088 164 C1086 172, 1072 174, 1068 166 Z" fill="#58CC02" />
          <path d="M1096 150 C1106 150, 1116 158, 1114 170 C1108 176, 1098 172, 1096 162 Z" fill="#58CC02" />
        </g>

        {/* === 8. MÚSICA & POP — Concert Hall & Equalizer Tower (Mint Teal) === */}
        <g className="landmark">
          <rect x="1166" y="210" width="128" height="180" rx="16" fill="#00A880" />
          <rect x="1174" y="218" width="112" height="172" rx="12" fill="#00CD9C" />
          {/* Giant Musical Note rooftop sign */}
          <rect x="1226" y="148" width="7" height="62" rx="3" fill="#0F766E" />
          <path d="M1226 148 L1264 138 V156 L1226 166 Z" fill="#14B8A6" />
          <rect x="1257" y="142" width="7" height="58" rx="3" fill="#0F766E" />
          <ellipse cx="1219" cy="208" rx="12" ry="8" fill="#FEF08A" />
          <ellipse cx="1250" cy="200" rx="12" ry="8" fill="#FEF08A" />
          {/* Equalizer Light Bars on Facade */}
          <rect x="1188" y="246" width="84" height="72" rx="10" fill="#0F172A" opacity="0.72" />
          <rect x="1198" y="282" width="10" height="28" rx="4" fill="#34D399" />
          <rect x="1214" y="264" width="10" height="46" rx="4" fill="#38BDF8" />
          <rect x="1230" y="256" width="10" height="54" rx="4" fill="#FFC800" />
          <rect x="1246" y="272" width="10" height="38" rx="4" fill="#F472B6" />
          <rect x="1262" y="288" width="10" height="22" rx="4" fill="#A78BFA" />
          {/* Concert doors */}
          <rect x="1202" y="336" width="56" height="54" rx="12" fill="#065F46" opacity="0.6" />
        </g>

        {/* === 9. DEPORTES — Floodlit Stadium Arena (Orange) === */}
        <g className="landmark">
          {/* Floodlight towers */}
          <line x1="1352" y1="290" x2="1340" y2="212" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
          <rect x="1322" y="198" width="34" height="16" rx="5" fill="#FEF08A" stroke="#C2410C" strokeWidth="3" />
          <line x1="1548" y1="290" x2="1560" y2="212" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
          <rect x="1544" y="198" width="34" height="16" rx="5" fill="#FEF08A" stroke="#C2410C" strokeWidth="3" />
          {/* Sweeping Arch */}
          <path d="M1332 308 Q1450 205 1568 308" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
          {/* Stadium Bowl */}
          <path d="M1326 306 H1574 L1560 390 H1340 Z" fill="#EA580C" />
          <path d="M1334 312 H1566 L1554 390 H1346 Z" fill="#FF9600" />
          {/* Arena arches */}
          <g fill="#FFF7ED" opacity="0.88">
            <rect x="1364" y="330" width="24" height="34" rx="12" />
            <rect x="1404" y="330" width="24" height="34" rx="12" />
            <rect x="1444" y="330" width="24" height="34" rx="12" />
            <rect x="1484" y="330" width="24" height="34" rx="12" />
            <rect x="1524" y="330" width="24" height="34" rx="12" />
          </g>
        </g>

        {/* Parkland trees & city ground promenade uniting the skyline across ultrawide viewports */}
        <g className="city-trees">
          <circle cx="-390" cy="378" r="18" fill="#58CC02" />
          <circle cx="-210" cy="376" r="16" fill="#4ADE80" />
          <circle cx="-35" cy="378" r="18" fill="#58CC02" />
          <circle cx="196" cy="376" r="18" fill="#58CC02" />
          <circle cx="352" cy="378" r="16" fill="#4ADE80" />
          <circle cx="556" cy="374" r="19" fill="#58CC02" />
          <circle cx="696" cy="378" r="16" fill="#4ADE80" />
          <circle cx="834" cy="374" r="19" fill="#58CC02" />
          <circle cx="1024" cy="376" r="18" fill="#4ADE80" />
          <circle cx="1148" cy="374" r="19" fill="#58CC02" />
          <circle cx="1310" cy="378" r="17" fill="#4ADE80" />
          <circle cx="1635" cy="376" r="18" fill="#58CC02" />
          <circle cx="1820" cy="378" r="16" fill="#4ADE80" />
          <circle cx="2010" cy="376" r="18" fill="#58CC02" />
        </g>
        <rect x="-1200" y="388" width="4000" height="54" className="city-ground" />
      </svg>

      {/* Soft atmospheric scrim so UI cards always read crisply */}
      <div className="city-readability-veil" />
    </div>
  );
});
