import { memo, type ReactNode } from 'react';

/* ============================================================================
 *  Hand-crafted storybook map of the Bay Area (viewBox 0 0 1000 1500).
 *  Not to scale: San Francisco is enlarged so every stop fits nicely.
 *  Every landmark illustration carries data-landmark="<id>" so tapping the
 *  drawing itself opens that place's day.
 * ==========================================================================*/

export const MAP_W = 1000;
export const MAP_H = 1500;

const INK = '#5B4A2F';
const SEA = '#8FD0D6';
const LAND = '#F3E6C4';
const PARK = '#A9CF8C';
const TREE = '#4E8F55';
const TREE_DARK = '#2F6B45';

/** Coastline: Pacific + Golden Gate + the whole bay, drawn clockwise. */
const WATER_PATH = `M0,0 L48,0 C40,60 22,120 30,170 C38,230 52,300 60,360 C66,400 92,430 118,448
C150,440 190,424 230,418 C262,414 282,404 296,396 C312,384 318,364 334,358 C350,352 356,378 372,392
C384,402 400,404 412,392 C424,372 426,330 444,306 C470,284 540,288 600,296 C660,302 720,300 770,318
C792,328 800,350 796,372 C792,400 786,430 790,452 C794,480 800,520 806,556 C812,590 822,616 818,640
C808,664 794,680 806,704 C820,740 822,800 808,860 C794,920 780,980 768,1050 C756,1120 744,1190 736,1250
C730,1290 726,1320 712,1340 C696,1356 664,1354 650,1336 C640,1310 640,1270 638,1230 C636,1180 632,1130 626,1100
C612,1090 600,1080 608,1060 C614,1040 622,1010 620,990 C618,960 624,940 640,912 C656,884 654,852 636,836
C620,822 604,800 600,770 C596,740 592,712 586,690 C582,670 578,656 574,646 C568,624 562,604 556,592
C546,572 530,552 516,540 C504,528 494,518 484,514 C460,522 440,528 420,526 C404,524 392,520 378,522
C356,528 336,534 316,536 C290,538 262,538 244,542 C236,544 232,545 230,546 C214,556 196,568 180,580
C164,592 150,600 130,604 C112,606 96,612 86,628 C78,660 76,700 76,740 C76,800 76,880 78,960
C80,1000 90,1060 100,1120 C110,1200 126,1300 140,1380 C150,1440 156,1480 160,1500 L0,1500 Z`;

const lm = (id: string) => ({ 'data-landmark': id, className: 'lm-art' });

function Tree({ x, y, s = 1, c = TREE }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x="-1.2" y="-2" width="2.4" height="6" fill="#7B4B2A" />
      <circle cx="0" cy="-6" r="6" fill={c} stroke={TREE_DARK} strokeWidth=".8" />
    </g>
  );
}

function Redwood({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x="-2" y="-6" width="4" height="10" fill="#8A4B2A" />
      <path d="M0,-40 L9,-14 L5,-14 L11,-2 L-11,-2 L-5,-14 L-9,-14 Z" fill={TREE_DARK} stroke="#1f4a30" strokeWidth=".8" />
    </g>
  );
}

function Wave({ x, y, d = 0 }: { x: number; y: number; d?: number }) {
  return (
    <path
      className="wave"
      style={{ animationDelay: `${d}s` }}
      d={`M${x},${y} q5,-5 10,0 t10,0 t10,0`}
      stroke="#FDF8EF"
      strokeWidth="1.8"
      fill="none"
      strokeLinecap="round"
      opacity=".8"
    />
  );
}

function Sailboat({ x, y, c = '#B85332', d = 0 }: { x: number; y: number; c?: string; d?: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <g className="bob" style={{ animationDelay: `${d}s` }}>
        <path d="M-10,0 L10,0 L6,5 L-6,5 Z" fill="#7B4B2A" stroke={INK} strokeWidth=".8" />
        <path d="M0,-1 L0,-20" stroke={INK} strokeWidth="1" />
        <path d="M1,-19 L10,-2 L1,-2 Z" fill="#FDF8EF" stroke={INK} strokeWidth=".8" />
        <path d="M-1,-16 L-8,-2 L-1,-2 Z" fill={c} stroke={INK} strokeWidth=".8" />
      </g>
    </g>
  );
}

function Label({ x, y, children, size = 'md', rotate = 0, color = INK, anchor = 'middle' }: {
  x: number; y: number; children: ReactNode; size?: 'xl' | 'lg' | 'md' | 'sm' | 'xs'; rotate?: number; color?: string; anchor?: 'middle' | 'start' | 'end';
}) {
  return (
    <text
      x={x}
      y={y}
      className={`map-label ml-${size}`}
      textAnchor={anchor}
      fill={color}
      transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
    >
      {children}
    </text>
  );
}

/* ---------------------------------------------------------------------------
 *  Landmark illustrations
 * -------------------------------------------------------------------------*/

function GoldenGateBridge() {
  const A = { x: 232, y: 545 };
  const B = { x: 118, y: 448 };
  const T1 = { x: 207, y: 524 };
  const T2 = { x: 143, y: 469 };
  const H = 46;
  const susp = Array.from({ length: 9 }, (_, i) => {
    const t = (i + 1) / 10;
    const dx = T1.x + (T2.x - T1.x) * t;
    const dy = T1.y + (T2.y - T1.y) * t;
    const h = H * (1 - 4 * t * (1 - t)) + 12 * 4 * t * (1 - t);
    return { dx, dy, h };
  });
  const tower = (T: { x: number; y: number }) => (
    <g>
      <rect x={T.x - 4} y={T.y - H - 2} width="8" height={H + 6} rx="1" fill="#D9462B" stroke="#8E2A1C" strokeWidth="1.2" />
      <rect x={T.x - 1} y={T.y - H + 4} width="2" height={H - 8} fill="#8E2A1C" opacity=".55" />
      {[8, 20, 32].map((o) => (
        <rect key={o} x={T.x - 5} y={T.y - H + o} width="10" height="2.4" fill="#B5361F" />
      ))}
    </g>
  );
  return (
    <g {...lm('ggbridge')}>
      <path d={`M${A.x},${A.y + 6} L${B.x},${B.y + 6}`} stroke="rgba(30,60,80,.18)" strokeWidth="9" strokeLinecap="round" />
      {susp.map((s, i) => (
        <line key={i} x1={s.dx} y1={s.dy} x2={s.dx} y2={s.dy - s.h} stroke="#C8432E" strokeWidth=".9" />
      ))}
      <path d={`M${A.x},${A.y} L${B.x},${B.y}`} stroke="#8E2A1C" strokeWidth="7" strokeLinecap="round" />
      <path d={`M${A.x},${A.y - 1.5} L${B.x},${B.y - 1.5}`} stroke="#E0553A" strokeWidth="4" strokeLinecap="round" />
      {tower(T1)}
      {tower(T2)}
      <path
        d={`M${A.x},${A.y - 3} Q226,504 ${T1.x},${T1.y - H} Q175,520 ${T2.x},${T2.y - H} Q126,430 ${B.x},${B.y - 3}`}
        stroke="#C8432E"
        strokeWidth="2"
        fill="none"
      />
      <Label x={138} y={520} size="sm" rotate={40} color="#8E2A1C">
        Golden Gate
      </Label>
    </g>
  );
}

function BayBridge() {
  const W = { x: 574, y: 646 };
  const M = { x: 690, y: 614 };
  const E = { x: 806, y: 604 };
  const towers = [0.25, 0.5, 0.75].map((t) => ({ x: W.x + (M.x - W.x) * t, y: W.y + (M.y - W.y) * t }));
  return (
    <g className="bay-bridge">
      <ellipse cx={M.x} cy={M.y - 2} rx="20" ry="10" fill="#B9D59B" stroke={INK} strokeWidth="1" />
      <ellipse cx={M.x + 4} cy={M.y - 22} rx="22" ry="12" fill="#C6DCA6" stroke={INK} strokeWidth="1" />
      <path d={`M${W.x},${W.y} L${M.x},${M.y} L${E.x},${E.y}`} stroke="#6E7887" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d={`M${W.x},${W.y - 1} L${M.x},${M.y - 1} L${E.x},${E.y - 1}`} stroke="#C9D1DB" strokeWidth="2" fill="none" />
      {towers.map((t, i) => (
        <rect key={i} x={t.x - 2} y={t.y - 20} width="4" height="22" fill="#8E99A8" stroke="#5c6573" strokeWidth=".8" />
      ))}
      <path
        d={`M${W.x},${W.y - 2} Q${(W.x + towers[0].x) / 2},${towers[0].y - 6} ${towers[0].x},${towers[0].y - 20} Q${(towers[0].x + towers[1].x) / 2},${towers[1].y - 4} ${towers[1].x},${towers[1].y - 20} Q${(towers[1].x + towers[2].x) / 2},${towers[2].y - 4} ${towers[2].x},${towers[2].y - 20} Q${(towers[2].x + M.x) / 2},${M.y - 6} ${M.x},${M.y - 2}`}
        stroke="#8E99A8"
        strokeWidth="1.2"
        fill="none"
      />
      <rect x="755" y="582" width="5" height="26" fill="#F4F4F0" stroke="#7d8794" strokeWidth=".8" />
      <path d="M757,584 L725,608 M757,584 L790,606 M757,590 L735,608 M757,590 L780,606" stroke="#AEB6C2" strokeWidth=".8" />
      <Label x={690} y={660} size="xs" rotate={-12}>
        Bay Bridge
      </Label>
    </g>
  );
}

function Alcatraz() {
  return (
    <g className="alcatraz">
      <ellipse cx="420" cy="466" rx="22" ry="9" fill="#CDBB8C" stroke={INK} strokeWidth="1.1" />
      <rect x="406" y="452" width="22" height="10" fill="#E9DFC6" stroke={INK} strokeWidth=".9" />
      <path d="M408,455 h18 M408,459 h18" stroke={INK} strokeWidth=".5" />
      <rect x="432" y="440" width="4" height="18" fill="#FDF8EF" stroke={INK} strokeWidth=".8" />
      <circle className="lighthouse-glow" cx="434" cy="439" r="5" fill="#F2C94C" opacity=".75" />
      <Label x={420} y={488} size="xs">
        Alcatraz
      </Label>
    </g>
  );
}

function PaintedLadies() {
  const colors = ['#F4B6C2', '#B5E0C8', '#B9D4F2', '#F7E3A1', '#D8C3EE'];
  return (
    <g {...lm('painted')}>
      {colors.map((c, i) => {
        const x = 304 + i * 8;
        return (
          <g key={i}>
            <rect x={x} y="684" width="8" height="12" fill={c} stroke={INK} strokeWidth=".7" />
            <path d={`M${x - 0.5},684 L${x + 4},677 L${x + 8.5},684 Z`} fill={c} stroke={INK} strokeWidth=".7" />
            <rect x={x + 2.5} y="689" width="3" height="4" fill="#fff" stroke={INK} strokeWidth=".4" />
          </g>
        );
      })}
      <path d="M300,697 h50" stroke="#7EAA6A" strokeWidth="3" />
    </g>
  );
}

function CityHall() {
  return (
    <g {...lm('cityhall')}>
      <rect x="428" y="672" width="28" height="10" fill="#F6F1E4" stroke={INK} strokeWidth=".9" />
      {[431, 435, 439, 445, 449, 453].map((x) => (
        <line key={x} x1={x} y1="674" x2={x} y2="681" stroke={INK} strokeWidth=".5" />
      ))}
      <rect x="437" y="664" width="10" height="8" fill="#F6F1E4" stroke={INK} strokeWidth=".8" />
      <path d="M435,665 Q442,648 449,665 Z" fill="#D9A441" stroke="#8a6420" strokeWidth=".9" />
      <rect x="441" y="649" width="2" height="5" fill="#D9A441" />
    </g>
  );
}

function OperaHouse() {
  return (
    <g {...lm('opera')}>
      <rect x="383" y="674" width="18" height="9" fill="#EFE5CF" stroke={INK} strokeWidth=".8" />
      <path d="M382,674 L392,668 L402,674 Z" fill="#E3D3AF" stroke={INK} strokeWidth=".8" />
      {[386, 390, 394, 398].map((x) => (
        <line key={x} x1={x} y1="675" x2={x} y2="682" stroke={INK} strokeWidth=".5" />
      ))}
    </g>
  );
}

function HayesCafe() {
  return (
    <g {...lm('hayes')}>
      <rect x="350" y="722" width="16" height="10" fill="#FDF8EF" stroke={INK} strokeWidth=".8" />
      <path d="M348,722 L368,722 L366,717 L350,717 Z" fill="#B85332" stroke={INK} strokeWidth=".7" />
      <path d="M352,717 v5 M356,717 v5 M360,717 v5 M364,717 v5" stroke="#FDF8EF" strokeWidth="1.2" />
      <path className="steam" d="M358,713 q-3,-4 0,-7 q3,-3 0,-6" stroke="#9a8a6a" strokeWidth="1" fill="none" />
    </g>
  );
}

function AMano() {
  return (
    <g {...lm('amano')}>
      <ellipse cx="376" cy="756" rx="8" ry="3" fill="#FDF8EF" stroke={INK} strokeWidth=".8" />
      <path d="M369,754 q7,-8 14,0" fill="#F2C94C" stroke={INK} strokeWidth=".7" />
      <path d="M372,751 q4,-3 8,0" stroke="#B85332" strokeWidth="1.2" fill="none" />
    </g>
  );
}

function StMary() {
  return (
    <g {...lm('stmary')}>
      <rect x="362" y="638" width="20" height="6" fill="#F4F0E6" stroke={INK} strokeWidth=".8" />
      <path d="M362,638 Q372,612 382,638 Z" fill="#FBFAF5" stroke={INK} strokeWidth=".9" />
      <path d="M372,616 v22 M366,632 Q372,620 378,632" stroke={INK} strokeWidth=".6" fill="none" />
      <path d="M372,608 v8 M369,611 h6" stroke="#D9A441" strokeWidth="1.4" />
    </g>
  );
}

function GoldenGatePark() {
  return (
    <g>
      <rect x="80" y="724" width="214" height="50" rx="8" fill={PARK} stroke="#6E9E5C" strokeWidth="1.2" />
      <rect x="290" y="726" width="44" height="12" rx="4" fill={PARK} stroke="#6E9E5C" strokeWidth="1" />
      {[
        [92, 736], [104, 760], [118, 742], [130, 766], [146, 734], [150, 758], [190, 734], [224, 762], [270, 732], [280, 762], [300, 732], [318, 732], [112, 752], [262, 770],
      ].map(([x, y], i) => (
        <Tree key={i} x={x} y={y} s={0.8} />
      ))}
      <ellipse cx="135" cy="752" rx="9" ry="4" fill={SEA} stroke="#6E9E5C" strokeWidth=".8" />
      <Label x={115} y={796} size="xs" anchor="start">
        Golden Gate Park
      </Label>
      {/* Japanese Tea Garden pagoda */}
      <g {...lm('teagarden')}>
        <rect x="164" y="724" width="8" height="16" fill="#C0392B" stroke={INK} strokeWidth=".7" />
        {[0, 6, 12].map((o) => (
          <path key={o} d={`M${158 + o / 3},${740 - o} Q168,${735 - o} ${178 - o / 3},${740 - o} L${174 - o / 3},${737 - o} L${162 + o / 3},${737 - o} Z`} fill="#8E2A1C" stroke={INK} strokeWidth=".6" />
        ))}
        <path d="M168,722 v-4" stroke={INK} strokeWidth="1" />
      </g>
      {/* Music Concourse bandshell */}
      <g {...lm('concourse')}>
        <path d="M196,770 Q206,754 216,770 Z" fill="#F4EBD6" stroke={INK} strokeWidth=".8" />
        <path d="M200,770 Q206,760 212,770" stroke={INK} strokeWidth=".5" fill="none" />
        <text x="218" y="763" fontSize="7" fill={INK}>♪</text>
      </g>
      {/* Cal Academy with living roof + glass sphere */}
      <g {...lm('calacademy')}>
        <rect x="232" y="740" width="28" height="9" fill="#F1EEE6" stroke={INK} strokeWidth=".8" />
        <path d="M232,740 q3.5,-6 7,0 q3.5,-6 7,0 q3.5,-6 7,0 q3.5,-6 7,0" fill="#7FB36A" stroke={INK} strokeWidth=".7" />
        <circle cx="246" cy="735" r="4" fill="#BFE6F0" stroke={INK} strokeWidth=".6" />
        <path d="M268,744 q4,-3 8,0 q-4,3 -8,0 l-2,-2 l0,4 z" fill="#F2A65A" stroke={INK} strokeWidth=".5" />
      </g>
    </g>
  );
}

function Presidio() {
  return (
    <g {...lm('presidio')}>
      <path d="M244,548 C270,544 320,540 330,552 C334,570 300,590 260,598 C232,600 222,580 230,560 Z" fill="#B6D59C" stroke="#7BA866" strokeWidth="1" />
      {[[256, 566], [270, 580], [292, 572], [244, 584], [306, 560], [282, 592]].map(([x, y], i) => (
        <Tree key={i} x={x} y={y} s={0.85} c={i % 2 ? TREE : '#5E9E5A'} />
      ))}
      <Label x={262} y={612} size="xs">
        Presidio
      </Label>
    </g>
  );
}

function PalaceFineArts() {
  return (
    <g {...lm('palace')}>
      <ellipse cx="348" cy="562" rx="12" ry="5" fill={SEA} stroke={INK} strokeWidth=".7" />
      <rect x="326" y="550" width="20" height="5" fill="#E9C7A2" stroke={INK} strokeWidth=".7" />
      {[328, 332, 336, 340, 344].map((x) => (
        <line key={x} x1={x} y1="550" x2={x} y2="555" stroke={INK} strokeWidth=".45" />
      ))}
      <path d="M327,550 Q336,532 345,550 Z" fill="#E3A77D" stroke={INK} strokeWidth=".9" />
      <path d="M331,550 Q336,540 341,550" stroke="#B5754E" strokeWidth=".6" fill="none" />
    </g>
  );
}

function BakerBeach() {
  return (
    <g {...lm('bakerbeach')}>
      <path d="M150,602 C160,594 178,582 196,570 L200,578 C186,588 168,600 156,606 Z" fill="#F4D9A4" stroke="#C9A86A" strokeWidth=".8" />
      <path d="M176,588 v-12" stroke={INK} strokeWidth="1" />
      <path d="M167,578 Q176,568 185,578 Z" fill="#B85332" stroke={INK} strokeWidth=".7" />
      <path d="M173,577 Q176,571 179,577" fill="#FDF8EF" />
    </g>
  );
}

function UnionSquareTree() {
  const lights = [[-4, -6, '#F2C94C'], [4, -10, '#C0392B'], [-6, -14, '#3A6FD8'], [5, -18, '#F2C94C'], [-3, -22, '#C0392B'], [2, -26, '#FDF8EF'], [-8, -4, '#FDF8EF'], [7, -4, '#3A6FD8']] as const;
  return (
    <g {...lm('unionsq')} transform="translate(468,640)">
      <rect x="-12" y="-1" width="24" height="5" rx="1" fill="#D8CDB6" stroke={INK} strokeWidth=".6" />
      <rect x="-2" y="-4" width="4" height="4" fill="#7B4B2A" />
      <path d="M0,-34 L10,-16 L6,-16 L13,-3 L-13,-3 L-6,-16 L-10,-16 Z" fill="#2E7D5B" stroke="#1f5a40" strokeWidth=".8" />
      {lights.map(([x, y, c], i) => (
        <circle key={i} className="twinkle" style={{ animationDelay: `${i * 0.25}s` }} cx={x} cy={y} r="1.4" fill={c} />
      ))}
      <path d="M0,-40 l1.6,3.4 3.6,.4 -2.7,2.4 .8,3.6 -3.3,-1.9 -3.3,1.9 .8,-3.6 -2.7,-2.4 3.6,-.4z" fill="#F2C94C" stroke="#a37a1f" strokeWidth=".5" />
    </g>
  );
}

function Downtown() {
  return (
    <g>
      {/* Cable-car track: Powell → Hyde */}
      <path d="M424,652 L421,610 L414,578 L398,544 L392,530" stroke="#7B4B2A" strokeWidth="1.6" strokeDasharray="3 2.5" fill="none" />
      <g {...lm('cablecar')} transform="translate(424,656)">
        <rect x="-9" y="-11" width="18" height="3" rx="1" fill="#7B4B2A" />
        <rect x="-8" y="-8" width="16" height="7" rx="1.5" fill="#C0392B" stroke={INK} strokeWidth=".6" />
        <rect x="-6" y="-7" width="3" height="3" fill="#FDF8EF" />
        <rect x="-1.5" y="-7" width="3" height="3" fill="#FDF8EF" />
        <rect x="3" y="-7" width="3" height="3" fill="#FDF8EF" />
      </g>
      {/* John's Grill */}
      <g {...lm('johns')}>
        <rect x="448" y="664" width="16" height="9" fill="#5A2E2A" stroke={INK} strokeWidth=".7" />
        <rect x="449" y="660" width="14" height="4" fill="#C9A35A" />
        <text x="456" y="671" fontSize="4.5" textAnchor="middle" fill="#F2C94C" fontWeight="700">JOHN'S</text>
      </g>
      {/* Macy's */}
      <g {...lm('macys')}>
        <rect x="494" y="640" width="18" height="12" fill="#F4EEE2" stroke={INK} strokeWidth=".7" />
        <path d="M503,642 l1.2,2.6 2.8,.3 -2.1,1.9 .6,2.8 -2.5,-1.5 -2.5,1.5 .6,-2.8 -2.1,-1.9 2.8,-.3z" fill="#C0392B" />
      </g>
      {/* Target */}
      <g {...lm('target')}>
        <circle cx="522" cy="684" r="6" fill="#fff" stroke="#C0392B" strokeWidth="2" />
        <circle cx="522" cy="684" r="2" fill="#C0392B" />
      </g>
      {/* Ross */}
      <g {...lm('ross')}>
        <rect x="479" y="676" width="14" height="9" fill="#2F5DA8" stroke={INK} strokeWidth=".6" />
        <text x="486" y="683" fontSize="5" textAnchor="middle" fill="#fff" fontWeight="800">ROSS</text>
      </g>
      {/* Dragon Gate */}
      <g {...lm('dragongate')}>
        <rect x="490" y="606" width="3" height="12" fill="#C0392B" />
        <rect x="503" y="606" width="3" height="12" fill="#C0392B" />
        <path d="M486,606 Q498,600 510,606 L508,603 Q498,597 488,603 Z" fill="#2E8B57" stroke={INK} strokeWidth=".7" />
        <path d="M492,598 Q498,594 504,598 L502,596 Q498,593 494,596 Z" fill="#2E8B57" stroke={INK} strokeWidth=".6" />
        <circle cx="498" cy="611" r="1.6" fill="#F2C94C" />
      </g>
      {/* Fortune cookie */}
      <g {...lm('fortune')}>
        <path d="M462,586 C462,578 470,576 470,582 C470,576 478,578 478,586 C474,584 471,585 470,588 C469,585 466,584 462,586 Z" fill="#E7B65C" stroke={INK} strokeWidth=".7" />
        <rect x="470" y="585" width="9" height="2.6" fill="#FFFDF7" stroke={INK} strokeWidth=".4" transform="rotate(-10 474 586)" />
      </g>
      {/* Grace Cathedral */}
      <g {...lm('grace')}>
        <rect x="415" y="598" width="18" height="12" fill="#E6DDCB" stroke={INK} strokeWidth=".7" />
        <rect x="415" y="588" width="5" height="12" fill="#E6DDCB" stroke={INK} strokeWidth=".7" />
        <rect x="428" y="588" width="5" height="12" fill="#E6DDCB" stroke={INK} strokeWidth=".7" />
        <path d="M415,588 l2.5,-5 2.5,5 M428,588 l2.5,-5 2.5,5" fill="#E6DDCB" stroke={INK} strokeWidth=".7" />
        <circle cx="424" cy="602" r="2.6" fill="#7A5BA6" stroke={INK} strokeWidth=".5" />
      </g>
      {/* Transamerica Pyramid */}
      <path d="M520,612 L523,582 L526,612 Z" fill="#F4F2EC" stroke={INK} strokeWidth=".7" />
      {/* Ferry Building */}
      <g {...lm('ferry')}>
        <rect x="532" y="590" width="32" height="7" fill="#EFE4CC" stroke={INK} strokeWidth=".7" transform="rotate(-30 548 594)" />
        <rect x="545" y="572" width="6" height="18" fill="#EFE4CC" stroke={INK} strokeWidth=".7" />
        <circle cx="548" cy="577" r="2" fill="#FDF8EF" stroke={INK} strokeWidth=".5" />
        <path d="M545,572 L548,566 L551,572 Z" fill="#B5A27A" stroke={INK} strokeWidth=".5" />
        <path d="M548,566 v-4 l4,1.5 -4,1.5" fill="#B85332" stroke={INK} strokeWidth=".4" />
      </g>
      {/* Coit Tower + Washington Square (Sts. Peter & Paul) */}
      <path d="M488,556 Q494,538 506,556 Z" fill="#B6D59C" stroke="#7BA866" strokeWidth=".7" />
      <rect x="495" y="534" width="5" height="16" fill="#F4F0E6" stroke={INK} strokeWidth=".6" />
      <g {...lm('washsq')}>
        <rect x="440" y="552" width="22" height="12" rx="2" fill={PARK} stroke="#6E9E5C" strokeWidth=".7" />
        <rect x="446" y="540" width="10" height="12" fill="#FBFAF5" stroke={INK} strokeWidth=".6" />
        <path d="M446,540 l1.5,-6 1.5,6 M453,540 l1.5,-6 1.5,6" fill="#FBFAF5" stroke={INK} strokeWidth=".6" />
      </g>
      {/* Lombard zig-zag */}
      <g {...lm('lombard')}>
        <rect x="398" y="556" width="16" height="20" fill="#CDE7B8" stroke="#7BA866" strokeWidth=".6" />
        <path d="M400,557 L412,560 L400,563 L412,566 L400,569 L412,572 L404,575" stroke="#B85332" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
        {[[399, 561], [413, 564], [399, 567], [413, 570]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.2" fill={i % 2 ? '#E86A92' : '#F2C94C'} />
        ))}
      </g>
      {/* Ghirardelli */}
      <g {...lm('ghirardelli')}>
        <rect x="374" y="528" width="20" height="9" fill="#B5633F" stroke={INK} strokeWidth=".7" />
        <rect x="376" y="523" width="16" height="5" fill="#FDF8EF" stroke={INK} strokeWidth=".5" />
        <text x="384" y="527" fontSize="3.4" textAnchor="middle" fill="#7a2f1d" fontWeight="800">GHIRARDELLI</text>
      </g>
      {/* Pier 39 + sea lions */}
      <g {...lm('pier39')}>
        <rect x="470" y="500" width="16" height="20" fill="#C9A26A" stroke={INK} strokeWidth=".7" transform="rotate(-18 478 510)" />
        <path d="M472,503 h12 M472,508 h12 M472,513 h12" stroke={INK} strokeWidth=".4" transform="rotate(-18 478 510)" />
        <rect x="490" y="500" width="12" height="5" fill="#B08F5A" stroke={INK} strokeWidth=".5" />
        <ellipse className="sealion" cx="494" cy="499" rx="3.2" ry="1.8" fill="#7B5A3A" />
        <ellipse className="sealion" style={{ animationDelay: '.6s' }} cx="499" cy="498.5" rx="3" ry="1.7" fill="#6B4A2B" />
      </g>
      {/* Trader Joe's (788 Laguna St) & Costco (10th St) */}
      <g {...lm('traderjoes')}>
        <rect x="348" y="678" width="16" height="9" fill="#C0392B" stroke={INK} strokeWidth=".6" />
        <text x="356" y="685" fontSize="4.6" textAnchor="middle" fill="#fff" fontWeight="800">TJ's</text>
      </g>
      <g {...lm('costco')}>
        <rect x="440" y="770" width="20" height="9" fill="#2F5DA8" stroke={INK} strokeWidth=".6" />
        <rect x="440" y="776" width="20" height="3" fill="#C0392B" />
        <text x="450" y="775.5" fontSize="4.2" textAnchor="middle" fill="#fff" fontWeight="800">COSTCO</text>
      </g>
    </g>
  );
}

function SouthSF() {
  return (
    <g>
      {/* Twin Peaks + Sutro Tower */}
      <path d="M250,850 Q275,800 300,840 Q318,808 340,852 Z" fill="#C9DDA5" stroke="#7BA866" strokeWidth="1" />
      <path d="M282,826 v-26 M276,812 h12 M278,806 h8" stroke="#C0392B" strokeWidth="1.3" />
      <Label x={300} y={862} size="xs">
        Twin Peaks
      </Label>
      {/* Lake Merced */}
      <path d="M100,926 C110,910 132,914 130,934 C128,952 104,950 100,926 Z" fill={SEA} stroke={INK} strokeWidth=".8" />
      {/* Crocker Amazon soccer field */}
      <g {...lm('crocker')}>
        <rect x="334" y="950" width="36" height="22" rx="2" fill="#7DBB5E" stroke="#4F8A3C" strokeWidth="1" />
        <path d="M352,950 v22 M334,955 h5 v12 h-5 M370,955 h-5 v12 h5" stroke="#fff" strokeWidth=".9" fill="none" />
        <circle cx="352" cy="961" r="3.2" fill="none" stroke="#fff" strokeWidth=".8" />
        <g className="soccer-ball" transform="translate(378,946)">
          <circle r="7" fill="#fff" stroke="#2B211C" strokeWidth="1" />
          <path d="M0,-3 l2.9,2.1 -1.1,3.4 h-3.6 l-1.1,-3.4z" fill="#2B211C" />
          <path d="M0,-7 v4 M6.6,-2 l-3.7,1.1 M4.1,5.7 l-2.3,-3.2 M-4.1,5.7 l2.3,-3.2 M-6.6,-2 l3.7,1.1" stroke="#2B211C" strokeWidth=".8" />
        </g>
      </g>
      <Label x={352} y={1000} size="xs">
        Crocker Amazon
      </Label>
    </g>
  );
}

function NorthBay() {
  return (
    <g>
      {/* Marin hills + Mt. Tam */}
      <path d="M40,330 C70,260 120,230 160,250 C190,200 240,170 290,220 C330,250 380,240 430,290 L444,306 C426,330 424,372 412,392 C380,400 340,352 300,396 C250,420 160,440 118,448 C80,420 60,380 40,330 Z" fill="#CFE2B4" stroke="#8DB474" strokeWidth="1" />
      <path d="M190,250 Q232,170 280,244 Z" fill="#B7D39A" stroke="#7BA866" strokeWidth="1" />
      <Label x={236} y={270} size="xs">
        Mt. Tamalpais
      </Label>
      <Label x={250} y={170} size="lg">
        MARIN
      </Label>
      {/* Muir Woods redwoods */}
      <g {...lm('muirwoods')}>
        <ellipse cx="140" cy="306" rx="44" ry="18" fill="#9CC584" />
        {[[110, 310, 0.9], [126, 300, 1.1], [142, 312, 1.25], [160, 300, 1], [174, 312, 0.85], [134, 322, 0.8], [152, 326, 0.75]].map(([x, y, s], i) => (
          <Redwood key={i} x={x} y={y} s={s} />
        ))}
        <Label x={142} y={346} size="sm">
          Muir Woods
        </Label>
      </g>
      {/* Sausalito hillside houses */}
      <g {...lm('sausalito')}>
        {[[282, 372, '#F4B6C2'], [292, 364, '#F7E3A1'], [302, 372, '#B9D4F2'], [312, 362, '#FDF8EF'], [274, 380, '#B5E0C8']].map(([x, y, c], i) => (
          <g key={i}>
            <rect x={x as number} y={y as number} width="8" height="7" fill={c as string} stroke={INK} strokeWidth=".6" />
            <path d={`M${(x as number) - 1},${y} l5,-4 5,4`} fill="#B85332" stroke={INK} strokeWidth=".5" />
          </g>
        ))}
        <Label x={268} y={360} size="sm" anchor="end">
          Sausalito
        </Label>
      </g>
      {/* Napa & Sonoma rolling vineyard hills */}
      <path d="M470,0 L1000,0 L1000,300 C900,296 820,316 770,318 C720,300 660,302 600,296 C540,288 470,284 444,306 C430,250 450,120 470,0 Z" fill="#EBDDA8" />
      {[
        'M470,120 C560,80 640,120 720,90 C800,60 900,100 1000,70',
        'M460,200 C560,170 660,210 760,180 C860,150 940,190 1000,170',
        'M470,270 C560,250 660,280 760,256 C860,236 940,262 1000,250',
      ].map((d, i) => (
        <path key={i} d={d} stroke="#C9B272" strokeWidth="1.4" fill="none" />
      ))}
      <g opacity=".75">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${500 + i * 54},${136 + (i % 2) * 8} l40,-12`} stroke="#7D9A4B" strokeWidth="1.6" strokeDasharray="2 3" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <path key={`b${i}`} d={`M${490 + i * 56},${222 + (i % 2) * 6} l42,-10`} stroke="#7D9A4B" strokeWidth="1.6" strokeDasharray="2 3" />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <path key={`c${i}`} d={`M${520 + i * 58},${48 + (i % 2) * 6} l40,-10`} stroke="#7D9A4B" strokeWidth="1.6" strokeDasharray="2 3" />
        ))}
      </g>
      <Label x={560} y={112} size="lg">
        SONOMA
      </Label>
      <Label x={920} y={168} size="lg">
        NAPA
      </Label>
      {/* Sonoma plaza: grapes + mission bell */}
      <g {...lm('sonoma')}>
        {[[594, 168], [600, 168], [606, 168], [597, 174], [603, 174], [600, 180]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.4" fill="#7A3E7A" stroke="#4a2049" strokeWidth=".6" />
        ))}
        <path d="M600,164 q4,-6 9,-5" stroke="#4F7A35" strokeWidth="1.4" fill="none" />
        <path d="M606,160 q5,-2 6,2 q-5,1 -6,-2z" fill="#6FA34B" />
      </g>
      {/* Castello di Amorosa */}
      <g {...lm('castello')}>
        <path d="M760,110 Q800,92 840,110 L840,116 L760,116 Z" fill="#B7CF8A" />
        <rect x="776" y="86" width="48" height="26" fill="#C9B79A" stroke={INK} strokeWidth="1" />
        <path d="M776,86 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3 h4 v-3 h4 v3" stroke={INK} strokeWidth=".8" fill="#C9B79A" />
        <rect x="768" y="72" width="12" height="40" fill="#BBA787" stroke={INK} strokeWidth="1" />
        <rect x="820" y="72" width="12" height="40" fill="#BBA787" stroke={INK} strokeWidth="1" />
        <path d="M766,72 L774,58 L782,72 Z M818,72 L826,58 L834,72 Z" fill="#B85332" stroke={INK} strokeWidth=".8" />
        <rect x="794" y="66" width="12" height="22" fill="#BBA787" stroke={INK} strokeWidth="1" />
        <path d="M792,66 L800,52 L808,66 Z" fill="#B85332" stroke={INK} strokeWidth=".8" />
        <path d="M800,52 v-8 l8,3 -8,3" fill="#C0392B" stroke={INK} strokeWidth=".6" />
        <path d="M795,112 v-10 a5,5 0 0 1 10,0 v10 z" fill="#5B4A2F" />
        <rect x="772" y="82" width="3" height="5" fill="#5B4A2F" />
        <rect x="825" y="82" width="3" height="5" fill="#5B4A2F" />
        <rect x="798" y="72" width="4" height="5" fill="#5B4A2F" />
        <Label x={800} y={130} size="sm">
          Castello di Amorosa
        </Label>
      </g>
      {/* Napa outlets */}
      <g {...lm('napaoutlets')}>
        {[[832, '#B85332'], [842, '#D9A441'], [852, '#3A6FD8']].map(([x, c], i) => (
          <g key={i}>
            <rect x={x as number} y={234 - (i % 2) * 2} width="9" height="11" rx="1" fill={c as string} stroke={INK} strokeWidth=".6" />
            <path d={`M${(x as number) + 2},${234 - (i % 2) * 2} q2.5,-5 5,0`} stroke={INK} strokeWidth=".8" fill="none" />
          </g>
        ))}
        <Label x={846} y={272} size="xs">
          Napa Outlets
        </Label>
      </g>
    </g>
  );
}

function EastBay() {
  return (
    <g>
      {/* Berkeley/Oakland hills */}
      <path d="M1000,330 C960,360 940,400 950,440 C930,480 960,520 940,560 C930,600 960,640 944,700 C940,760 970,820 1000,840 Z" fill="#C9DDA5" stroke="#8DB474" strokeWidth="1" />
      <Label x={930} y={394} size="md">
        BERKELEY
      </Label>
      <Label x={912} y={512} size="sm">
        Emeryville
      </Label>
      <Label x={930} y={720} size="md">
        OAKLAND
      </Label>
      {/* Berkeley Boathouse */}
      <g {...lm('boathouse')}>
        <path d="M790,456 h22" stroke="#7B4B2A" strokeWidth="2" />
        <path d="M796,456 v5 M806,456 v5" stroke="#7B4B2A" strokeWidth="1" />
        <rect x="796" y="446" width="12" height="9" fill="#FDF8EF" stroke={INK} strokeWidth=".7" />
        <path d="M794,446 L802,440 L810,446 Z" fill="#2F6B8A" stroke={INK} strokeWidth=".7" />
      </g>
      {/* UC Berkeley Campanile */}
      <g {...lm('campanile')}>
        <rect x="900" y="412" width="10" height="30" fill="#F1EADB" stroke={INK} strokeWidth=".8" />
        <rect x="902" y="416" width="6" height="4" fill="#5B4A2F" />
        <path d="M899,412 L905,398 L911,412 Z" fill="#6FA38A" stroke={INK} strokeWidth=".8" />
        <rect x="893" y="442" width="24" height="4" fill="#E4D8BE" stroke={INK} strokeWidth=".6" />
        <text x="905" y="456" fontSize="7" textAnchor="middle" fill="#2F5DA8" fontWeight="800" fontFamily="'Plus Jakarta Sans', sans-serif">Cal</text>
      </g>
      {/* IKEA Emeryville */}
      <g {...lm('ikea')}>
        <rect x="824" y="536" width="24" height="13" fill="#2F5DA8" stroke={INK} strokeWidth=".7" />
        <rect x="826" y="540" width="20" height="5" fill="#F2C94C" />
        <text x="836" y="544.2" fontSize="4.4" textAnchor="middle" fill="#2F5DA8" fontWeight="800">IKEA</text>
      </g>
      {/* Cathedral of Christ the Light */}
      <g {...lm('christlight')}>
        <path d="M850,632 Q858,606 866,632 Z" fill="#D7E9F2" stroke={INK} strokeWidth=".8" />
        <path d="M858,610 v22 M853,624 Q858,616 863,624" stroke="#7FA7BA" strokeWidth=".6" fill="none" />
      </g>
      {/* Lake Merritt with necklace of lights */}
      <g {...lm('lakemerritt')}>
        <path d="M894,660 C900,646 926,650 928,664 C930,680 914,688 902,682 C896,690 884,684 888,674 C884,668 890,662 894,660 Z" fill={SEA} stroke={INK} strokeWidth=".9" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <circle key={i} className="twinkle" style={{ animationDelay: `${i * 0.2}s` }} cx={908 + Math.cos(a) * 20} cy={668 + Math.sin(a) * 15} r="1.3" fill="#F2C94C" />
          );
        })}
        <Label x={908} y={700} size="xs">
          Lake Merritt
        </Label>
      </g>
    </g>
  );
}

function SouthBay() {
  return (
    <g>
      {/* Santa Cruz mountains */}
      {[
        [170, 1130, 60], [250, 1100, 70], [210, 1200, 64], [300, 1180, 58], [260, 1280, 66], [360, 1260, 52], [180, 1300, 50],
      ].map(([x, y, w], i) => (
        <path key={i} d={`M${x - w},${y} Q${x},${y - w * 1.1} ${x + w},${y} Z`} fill={i % 2 ? '#BFD79A' : '#CFE2B4'} stroke="#8DB474" strokeWidth="1" />
      ))}
      <path d="M330,1080 C350,1120 360,1160 380,1200" stroke={SEA} strokeWidth="6" strokeLinecap="round" fill="none" />
      {/* Highways */}
      <path d="M560,990 C580,1080 600,1180 640,1290 C660,1340 680,1370 692,1392" stroke="#FDF8EF" strokeWidth="4" fill="none" />
      <path d="M560,990 C580,1080 600,1180 640,1290 C660,1340 680,1370 692,1392" stroke="#C9B272" strokeWidth="1" strokeDasharray="5 4" fill="none" />
      <path d="M300,1000 C340,1110 420,1230 500,1330 C520,1360 540,1390 546,1408" stroke="#FDF8EF" strokeWidth="4" fill="none" />
      <path d="M300,1000 C340,1110 420,1230 500,1330 C520,1360 540,1390 546,1408" stroke="#C9B272" strokeWidth="1" strokeDasharray="5 4" fill="none" />
      <text x="596" y="1140" className="map-label ml-xs" fill={INK}>101</text>
      <text x="412" y="1210" className="map-label ml-xs" fill={INK}>280</text>
      {/* SFO */}
      <g>
        <path d="M560,1092 L600,1072 M566,1104 L606,1084" stroke="#B8AE96" strokeWidth="3" />
        <g transform="translate(578,1070) rotate(-25)">
          <path d="M-12,0 L12,0 L14,-2 L12,-3 L-10,-3 Z" fill="#FDF8EF" stroke={INK} strokeWidth=".7" />
          <path d="M-2,-2 L-8,-10 L-4,-10 L4,-2 Z M-2,0 L-8,7 L-4,7 L4,0 Z M-10,-2 L-14,-7 L-12,-7 L-7,-2 Z" fill="#3A6FD8" stroke={INK} strokeWidth=".5" />
        </g>
        <Label x={560} y={1122} size="xs" anchor="end">
          Aeropuerto SFO ✈
        </Label>
      </g>
      <Label x={330} y={1360} size="lg">
        SILICON VALLEY
      </Label>
      {/* Hoover Tower */}
      <g {...lm('hoover')}>
        <rect x="540" y="1378" width="12" height="30" fill="#EFE4CC" stroke={INK} strokeWidth=".8" />
        <rect x="542" y="1384" width="8" height="5" fill="#5B4A2F" />
        <path d="M539,1378 Q546,1362 553,1378 Z" fill="#C0533A" stroke={INK} strokeWidth=".8" />
        <rect x="532" y="1406" width="28" height="5" fill="#D9C6A0" stroke={INK} strokeWidth=".6" />
        <Label x={546} y={1426} size="xs">
          Stanford
        </Label>
      </g>
      {/* Googleplex + colorful bikes */}
      <g {...lm('googleplex')}>
        <rect x="670" y="1378" width="44" height="16" rx="2" fill="#F4F4F0" stroke={INK} strokeWidth=".8" />
        <rect x="670" y="1374" width="11" height="4" fill="#4285F4" />
        <rect x="681" y="1374" width="11" height="4" fill="#EA4335" />
        <rect x="692" y="1374" width="11" height="4" fill="#FBBC05" />
        <rect x="703" y="1374" width="11" height="4" fill="#34A853" />
        <text x="692" y="1389" fontSize="7" textAnchor="middle" fontWeight="800" fontFamily="'Plus Jakarta Sans', sans-serif">
          <tspan fill="#4285F4">G</tspan><tspan fill="#EA4335">o</tspan><tspan fill="#FBBC05">o</tspan><tspan fill="#4285F4">g</tspan><tspan fill="#34A853">l</tspan><tspan fill="#EA4335">e</tspan>
        </text>
        {['#4285F4', '#EA4335', '#FBBC05', '#34A853'].map((c, i) => (
          <g key={c} transform={`translate(${672 + i * 12},1402)`}>
            <circle cx="0" cy="0" r="2.4" fill="none" stroke={INK} strokeWidth=".7" />
            <circle cx="7" cy="0" r="2.4" fill="none" stroke={INK} strokeWidth=".7" />
            <path d="M0,0 L2.5,-3.5 L6,-3.5 L7,0 M2.5,-3.5 L3.5,0 L0,0" stroke={c} strokeWidth="1.2" fill="none" />
          </g>
        ))}
        <Label x={692} y={1424} size="xs">
          Mountain View
        </Label>
      </g>
      {/* Computer History Museum */}
      <g {...lm('chm')}>
        <rect x="758" y="1428" width="30" height="14" fill="#E6EEF2" stroke={INK} strokeWidth=".8" />
        <rect x="766" y="1431" width="12" height="8" fill="#2E7D5B" stroke={INK} strokeWidth=".6" />
        <path d="M768,1431 v-2 M772,1431 v-2 M776,1431 v-2 M768,1439 v2 M772,1439 v2 M776,1439 v2" stroke={INK} strokeWidth=".6" />
        <Label x={773} y={1474} size="xs">
          Computer History Museum
        </Label>
      </g>
    </g>
  );
}

function Compass() {
  return (
    <g transform="translate(70,1396)" className="compass">
      <circle r="30" fill="#FDF8EF" stroke={INK} strokeWidth="1.4" />
      <circle r="24" fill="none" stroke={INK} strokeWidth=".6" strokeDasharray="2 2" />
      <path d="M0,-27 L5,0 L0,27 L-5,0 Z" fill="#B85332" stroke={INK} strokeWidth=".8" />
      <path d="M-27,0 L0,5 L27,0 L0,-5 Z" fill="#D9A441" stroke={INK} strokeWidth=".8" />
      <circle r="3" fill={INK} />
      <text y="-33" textAnchor="middle" className="map-label ml-xs" fill={INK}>N</text>
    </g>
  );
}

function Whale() {
  return (
    <g transform="translate(40,1180)" className="whale">
      <path d="M-18,0 C-18,-10 8,-12 14,-2 L22,-8 L20,2 L24,8 L14,4 C8,10 -18,10 -18,0 Z" fill="#5E8FB0" stroke={INK} strokeWidth=".8" />
      <circle cx="-10" cy="-2" r="1.2" fill={INK} />
      <path className="spout" d="M-6,-10 q-3,-8 -6,-10 M-6,-10 q0,-9 1,-12 M-6,-10 q3,-8 6,-10" stroke="#FDF8EF" strokeWidth="1.4" fill="none" />
    </g>
  );
}

function Cartouche() {
  return (
    <g transform="translate(388,1476)">
      <path d="M-140,-16 L140,-16 L150,0 L140,16 L-140,16 L-150,0 Z" fill="#FDF8EF" stroke={INK} strokeWidth="1.4" />
      <path d="M-150,0 L-170,-12 L-162,0 L-170,12 Z M150,0 L170,-12 L162,0 L170,12 Z" fill="#D9A441" stroke={INK} strokeWidth="1" />
      <text y="6" textAnchor="middle" className="map-label ml-md" fill="#144237">
        ✦ Mapa del Tesoro · Bahía de SF ✦
      </text>
    </g>
  );
}

/* ---------------------------------------------------------------------------
 *  The full static map (memoised: it never re-renders while panning).
 * -------------------------------------------------------------------------*/
function MapArtInner() {
  return (
    <g className="map-art">
      <defs>
        <clipPath id="map-card">
          <rect x="0" y="0" width={MAP_W} height={MAP_H} rx="22" />
        </clipPath>
        <pattern id="sf-grid" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
          <path d="M18,0 L0,0 0,18" fill="none" stroke="#E6D6AE" strokeWidth=".9" />
        </pattern>
        <linearGradient id="sea-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9AD7DB" />
          <stop offset="1" stopColor="#74BCCB" />
        </linearGradient>
        <radialGradient id="home-glow">
          <stop offset="0" stopColor="#FFE9A8" stopOpacity=".95" />
          <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* the wider world beyond the treasure-map card (seen when zooming near the edges) */}
      <rect x="-3000" y="-3000" width="7000" height="7500" fill="#EEE3C3" />
      <path d="M-3000,-3000 L60,-3000 L48,0 L160,1500 L230,4500 L-3000,4500 Z" fill="#8FCDD5" />
      <path d="M60,-3000 L48,0 M160,1500 L230,4500" stroke={INK} strokeWidth="1.8" fill="none" />
      {[[-60, 300], [-120, 700], [-40, 1000], [-90, 1300], [20, -200], [60, 1700], [-200, 500]].map(([x, y], i) => (
        <Wave key={i} x={x} y={y} d={(i % 4) * 0.7} />
      ))}
      <path d="M1000,320 C1060,300 1100,360 1160,330 L1160,900 C1100,880 1060,940 1000,920 Z" fill="#DCE6B8" opacity=".7" />
      <path d="M-3000,-3000 H4000 V4500 H-3000 Z M0,0 V1500 H1000 V0 Z" fillRule="evenodd" fill="rgba(246,238,215,.5)" />

      {/* paper card + shadow */}
      <rect x="8" y="12" width={MAP_W} height={MAP_H} rx="22" fill="rgba(70,50,20,.18)" />
      <g clipPath="url(#map-card)">
        <rect x="0" y="0" width={MAP_W} height={MAP_H} fill={LAND} />
        {/* regions */}
        <path d="M86,604 L240,528 L500,500 L590,600 L670,850 L640,1000 L70,1000 Z" fill="#F8EED6" />
        <path d="M86,604 L240,528 L500,500 L590,600 L670,850 L640,1000 L70,1000 Z" fill="url(#sf-grid)" />
        <path d="M70,1000 L640,1000 L740,1500 L100,1500 Z" fill="#EEF0C8" />
        <path d="M790,300 L1000,300 L1000,1500 L700,1500 L700,1340 Z" fill="#F1E9C4" />
        <NorthBay />
        <EastBay />
        <SouthBay />
        <SouthSF />
        <GoldenGatePark />
        <Presidio />

        {/* water on top of land so the coastline is crisp */}
        <path d={WATER_PATH} fill="url(#sea-grad)" />
        <path d={WATER_PATH} fill="none" stroke="#C4ECEE" strokeWidth="9" opacity=".55" />
        <path d={WATER_PATH} fill="none" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />

        {/* waves, boats & friends */}
        {[
          [26, 560], [40, 700], [26, 860], [44, 1020], [70, 1270], [104, 1460], [480, 476], [600, 404], [700, 360], [650, 486],
          [730, 540], [700, 720], [742, 780], [700, 950], [690, 1100], [690, 1240], [340, 470], [560, 452], [640, 860], [24, 420],
        ].map(([x, y], i) => (
          <Wave key={i} x={x} y={y} d={(i % 5) * 0.6} />
        ))}
        <Sailboat x={348} y={452} />
        <Sailboat x={560} y={418} c="#D9A441" d={0.8} />
        <Sailboat x={330} y={424} c="#144237" d={1.4} />
        <Sailboat x={650} y={522} d={0.4} />
        <g transform="translate(676,720)" className="ferry-boat">
          <path d="M-16,0 L16,0 L12,6 L-12,6 Z" fill="#FDF8EF" stroke={INK} strokeWidth=".8" />
          <rect x="-9" y="-6" width="16" height="6" fill="#2E7D5B" stroke={INK} strokeWidth=".7" />
          <rect x="-2" y="-11" width="4" height="5" fill="#B85332" stroke={INK} strokeWidth=".6" />
        </g>
        <path d="M612,760 l4,3 4,-3 M628,752 l3,2 3,-2 M480,440 l4,3 4,-3" stroke={INK} strokeWidth="1" fill="none" />
        <Alcatraz />
        <Whale />
        <Compass />

        {/* bridges & SF landmarks above water */}
        <BayBridge />
        <GoldenGateBridge />
        <PalaceFineArts />
        <BakerBeach />
        <PaintedLadies />
        <CityHall />
        <OperaHouse />
        <HayesCafe />
        <AMano />
        <StMary />
        <Downtown />
        <UnionSquareTree />

        {/* home glow (the star & photo live in the pins layer) */}
        <circle className="home-glow" cx="410" cy="712" r="34" fill="url(#home-glow)" />

        {/* big labels */}
        <Label x={360} y={910} size="xl" color="#144237">
          SAN FRANCISCO
        </Label>
        <Label x={36} y={820} size="md" rotate={-90} color="#2F6B8A">
          Océano Pacífico
        </Label>
        <Label x={714} y={900} size="md" rotate={-80} color="#2F6B8A">
          Bahía de San Francisco
        </Label>
        <Cartouche />
      </g>
      {/* card border + dotted inner frame */}
      <rect x="1.5" y="1.5" width={MAP_W - 3} height={MAP_H - 3} rx="21" fill="none" stroke={INK} strokeWidth="3" />
      <rect x="12" y="12" width={MAP_W - 24} height={MAP_H - 24} rx="16" fill="none" stroke="#B08F4E" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
    </g>
  );
}

const MapArt = memo(MapArtInner);
export default MapArt;
