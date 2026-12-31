import type { ReactNode } from 'react';
import type { Stamp, StampId } from '../data/itinerary';

/** Small illustrations drawn inside a 100×100 box (center 50,50). */
function Art({ id, c }: { id: StampId; c: string }): ReactNode {
  const ink = c;
  switch (id) {
    case 'cascanueces':
      return (
        <g>
          <rect x="40" y="18" width="20" height="16" rx="2" fill="#2B211C" />
          <rect x="38" y="32" width="24" height="4" fill="#D9A441" />
          <circle cx="50" cy="44" r="9" fill="#F2D3B3" stroke={ink} strokeWidth="1.5" />
          <path d="M43 48 q7 5 14 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="46.5" cy="42" r="1.3" fill="#2B211C" />
          <circle cx="53.5" cy="42" r="1.3" fill="#2B211C" />
          <rect x="40" y="53" width="20" height="18" rx="3" fill={ink} />
          <circle cx="50" cy="58" r="1.6" fill="#D9A441" />
          <circle cx="50" cy="64" r="1.6" fill="#D9A441" />
          <rect x="42" y="71" width="6" height="12" fill="#2B211C" />
          <rect x="52" y="71" width="6" height="12" fill="#2B211C" />
        </g>
      );
    case 'embarcadero':
      return (
        <g>
          {/* Ferry Building clock tower + arcade */}
          <path d="M32 14 L35 22 L29 22 Z" fill="#D9A441" />
          <rect x="27" y="22" width="10" height="30" rx="1" fill={ink} />
          <circle cx="32" cy="31" r="4.2" fill="#FDF8EF" stroke="#D9A441" strokeWidth="1.2" />
          <path d="M32 31 v-2.4 M32 31 l2 1.2" stroke="#2B211C" strokeWidth="1.1" strokeLinecap="round" />
          <rect x="16" y="48" width="32" height="18" rx="1.5" fill={ink} />
          {[20, 26, 32, 38].map((x) => (
            <path key={x} d={`M${x} 66 v-8 a2.2 2.2 0 0 1 4.4 0 v8 z`} fill="#FDF8EF" />
          ))}
          {/* Fisherman's Wharf sailboat & bay */}
          <path d="M68 24 L68 54 M68 26 L82 48 L68 48 Z" fill="#F2C94C" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M68 30 L56 48 L68 48 Z" fill="#FDF8EF" stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M54 54 h28 l-4 8 h-20 z" fill="#B85332" stroke="#2B211C" strokeWidth="1.2" />
          {/* Bay waves */}
          <path d="M12 70 Q24 65 36 70 T60 70 T88 70" stroke="#3A7FB0" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M16 77 Q28 73 40 77 T64 77 T84 77" stroke="#6FAED4" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'aniversario':
      return (
        <g stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round">
          <path d="M30 30 l12 0 l-2 18 q-4 5 -8 0 z" fill="#F6E3B4" />
          <path d="M36 52 v18 M30 72 h12" />
          <path d="M58 30 l12 0 l-2 18 q-4 5 -8 0 z" fill="#F6E3B4" transform="rotate(14 64 40)" />
          <path d="M62 52 v18 M56 72 h12" transform="rotate(14 64 60)" />
          <path d="M50 26 c-2-4-8-2-7 2 c1 3 7 6 7 6 s6-3 7-6 c1-4-5-6-7-2z" fill={ink} stroke="none" />
          <path d="M47 18 l2 4 M53 18 l-2 4 M50 14 v5" />
        </g>
      );
    case 'juegos':
      return (
        <g>
          {/* Die */}
          <rect x="20" y="34" width="34" height="34" rx="6" fill="#FFFDF6" stroke={ink} strokeWidth="2.4" transform="rotate(-10 37 51)" />
          <g fill={ink} transform="rotate(-10 37 51)">
            <circle cx="29" cy="43" r="2.6" />
            <circle cx="45" cy="43" r="2.6" />
            <circle cx="37" cy="51" r="2.6" />
            <circle cx="29" cy="59" r="2.6" />
            <circle cx="45" cy="59" r="2.6" />
          </g>
          {/* Wine glass */}
          <path d="M62 24 h18 l-2 18 q-7 8 -14 0 z" fill="#8E3B5A" stroke="#2B211C" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M64 26 h14 l-0.6 7 h-12.8 z" fill="#FFFDF6" opacity=".65" />
          <path d="M71 48 v20 M64 70 h14" stroke="#2B211C" strokeWidth="2.4" strokeLinecap="round" />
          {/* Cheese wedge */}
          <path d="M46 72 L68 58 L82 72 Z" fill="#F2C94C" stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="64" cy="67" r="2.2" fill="#D9A441" />
        </g>
      );
    case 'painted':
      return (
        <g stroke="#2B211C" strokeWidth="1.4" strokeLinejoin="round">
          {/* Sky hills */}
          <path d="M12 64 Q30 58 50 62 T88 60 L88 74 L12 74 Z" fill="#7FB069" stroke="none" />
          {/* Three iconic pastel Victorian houses */}
          {[
            { x: 18, y: 34, fill: '#F2C94C' },
            { x: 40, y: 28, fill: '#E88D72' },
            { x: 62, y: 32, fill: '#94C5CC' },
          ].map((h) => (
            <g key={h.x}>
              <path d={`M${h.x} ${h.y + 10} L${h.x + 10} ${h.y} L${h.x + 20} ${h.y + 10} Z`} fill={ink} />
              <rect x={h.x} y={h.y + 10} width="20" height={72 - (h.y + 10)} fill={h.fill} />
              <rect x={h.x + 4} y={h.y + 15} width="4" height="6" fill="#FFFDF6" />
              <rect x={h.x + 12} y={h.y + 15} width="4" height="6" fill="#FFFDF6" />
              <rect x={h.x + 7} y={56} width="6" height="10" fill="#FFFDF6" />
            </g>
          ))}
        </g>
      );
    case 'galletas':
      return (
        <g>
          <path d="M22 58 C22 34 50 28 50 46 C50 28 78 34 78 58 C66 52 56 56 50 64 C44 56 34 52 22 58 Z" fill="#E7B65C" stroke={ink} strokeWidth="2.2" />
          <path d="M50 46 L50 64" stroke={ink} strokeWidth="1.6" />
          <rect x="44" y="60" width="34" height="9" rx="1" fill="#FFFDF7" stroke={ink} strokeWidth="1.4" transform="rotate(-8 60 64)" />
          <path d="M48 64 h24" stroke={ink} strokeWidth="1" strokeDasharray="3 2" transform="rotate(-8 60 64)" />
        </g>
      );
    case 'goldengate':
      return (
        <g>
          <path d="M14 70 Q30 66 50 70 T86 70" stroke="#3A7FB0" strokeWidth="3" fill="none" />
          <rect x="30" y="24" width="5" height="44" fill="#C2412D" />
          <rect x="65" y="24" width="5" height="44" fill="#C2412D" />
          <path d="M30 32 h5 M30 44 h5 M65 32 h5 M65 44 h5" stroke="#7d2219" strokeWidth="2" />
          <path d="M14 56 Q24 30 32 26 Q50 56 68 26 Q76 30 86 56" stroke="#C2412D" strokeWidth="2.2" fill="none" />
          <rect x="12" y="56" width="76" height="5" fill="#C2412D" />
        </g>
      );
    case 'anionuevo':
      return (
        <g strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M38 36 l0 -14" stroke="#D9A441" strokeWidth="2.4" transform={`rotate(${a} 38 36)`} />
          ))}
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path key={a} d="M66 30 l0 -10" stroke={ink} strokeWidth="2.4" transform={`rotate(${a} 66 30)`} />
          ))}
          <text x="50" y="74" textAnchor="middle" fontSize="20" fontWeight="800" fill={ink} fontFamily="'Plus Jakarta Sans', sans-serif">
            2027
          </text>
        </g>
      );
    case 'muirwoods':
      return (
        <g>
          {[
            [32, 30, 0.8],
            [50, 18, 1],
            [68, 30, 0.8],
          ].map(([x, top, s], i) => (
            <g key={i}>
              <rect x={x - 2.5} y={70 - 8} width="5" height="16" fill="#7B4B2A" />
              <path d={`M${x} ${top} L${x + 12 * s} ${66} L${x - 12 * s} ${66} Z`} fill={ink} />
              <path d={`M${x} ${top + 14} L${x + 9 * s} ${52} L${x - 9 * s} ${52} Z`} fill="#2E7D5B" />
            </g>
          ))}
        </g>
      );
    case 'castello':
      return (
        <g fill={ink} stroke="#2B211C" strokeWidth="1.2">
          <rect x="26" y="40" width="48" height="36" />
          <rect x="20" y="28" width="14" height="48" />
          <rect x="66" y="28" width="14" height="48" />
          <path d="M20 28 h3 v-4 h3 v4 h2 v-4 h3 v4 h3 M66 28 h3 v-4 h3 v4 h2 v-4 h3 v4 h3" fill="none" />
          <path d="M44 76 v-12 a6 6 0 0 1 12 0 v12 z" fill="#2B211C" />
          <path d="M50 40 v-18 M50 22 l10 4 l-10 4" fill="#C0392B" />
        </g>
      );
    case 'acuario':
      return (
        <g>
          <path d="M22 52 C34 34 58 34 70 52 C58 70 34 70 22 52 Z" fill="#F2A65A" stroke={ink} strokeWidth="2" />
          <path d="M70 52 L84 40 L84 64 Z" fill="#F2A65A" stroke={ink} strokeWidth="2" />
          <circle cx="34" cy="49" r="3" fill="#2B211C" />
          <path d="M46 40 v24 M56 42 v20" stroke="#fff" strokeWidth="3" />
          <circle cx="30" cy="26" r="4" fill="none" stroke={ink} strokeWidth="1.6" />
          <circle cx="40" cy="18" r="2.6" fill="none" stroke={ink} strokeWidth="1.6" />
        </g>
      );
    case 'cablecar':
      return (
        <g stroke="#2B211C" strokeWidth="1.4">
          <path d="M50 14 L50 26" />
          <rect x="18" y="26" width="64" height="8" rx="3" fill="#7B4B2A" />
          <rect x="16" y="34" width="68" height="28" rx="3" fill={ink} />
          {[22, 36, 50, 64].map((x) => (
            <rect key={x} x={x} y="38" width="10" height="11" rx="1" fill="#FDF8EF" />
          ))}
          <rect x="16" y="54" width="68" height="4" fill="#D9A441" />
          <circle cx="30" cy="66" r="5" fill="#2B211C" />
          <circle cx="70" cy="66" r="5" fill="#2B211C" />
          <path d="M8 72 h84" strokeWidth="2.4" />
        </g>
      );
    case 'matri':
      return (
        <g>
          <rect x="18" y="34" width="44" height="34" rx="3" fill="#2B211C" />
          <path d="M18 34 l6 -10 h44 l-6 10 z" fill={ink} />
          <path d="M28 24 l-4 10 M40 24 l-4 10 M52 24 l-4 10" stroke="#fff" strokeWidth="3" />
          <circle cx="66" cy="58" r="9" fill="none" stroke="#D9A441" strokeWidth="3.5" />
          <circle cx="76" cy="58" r="9" fill="none" stroke="#D9A441" strokeWidth="3.5" />
          <path d="M66 44 l4 -5 l4 5" fill="#9FD3F2" stroke="#2B211C" strokeWidth="1" />
          <text x="40" y="58" textAnchor="middle" fontSize="13" fill="#fff">▶</text>
        </g>
      );
    case 'googleplex':
      return (
        <g strokeLinecap="round">
          <circle cx="30" cy="62" r="13" fill="none" stroke="#4285F4" strokeWidth="4" />
          <circle cx="70" cy="62" r="13" fill="none" stroke="#34A853" strokeWidth="4" />
          <path d="M30 62 L44 40 L60 40 L70 62 M44 40 L52 62 L30 62 M60 40 L57 32 M40 36 h8" stroke="#EA4335" strokeWidth="3.4" fill="none" />
          <path d="M52 62 l4 -2" stroke="#FBBC05" strokeWidth="4" />
          <rect x="54" y="28" width="10" height="5" rx="2" fill="#FBBC05" />
        </g>
      );
    case 'bakerbeach':
      return (
        <g>
          <circle cx="70" cy="28" r="9" fill="#F2C94C" />
          <path d="M14 60 Q30 54 50 58 T86 56 L86 86 L14 86 Z" fill="#F4D9A4" />
          <path d="M14 52 Q26 46 38 52 T62 52 T86 50" stroke="#3A7FB0" strokeWidth="3" fill="none" />
          <path d="M20 46 v-16 M34 46 v-16 M18 34 Q27 22 36 34" stroke="#C2412D" strokeWidth="2" fill="none" />
          <path d="M60 64 l2 -16 M62 48 c-12 -2 -14 6 -14 6 h28 s-2 -8 -14 -6" stroke={ink} strokeWidth="2" fill={ink} />
        </g>
      );
  }
}

function Frame({ shape, c }: { shape: Stamp['shape']; c: string }) {
  switch (shape) {
    case 'round':
      return (
        <g>
          <circle cx="60" cy="60" r="56" fill="#FFFDF6" stroke={c} strokeWidth="3" />
          <circle cx="60" cy="60" r="48" fill="none" stroke={c} strokeWidth="1.4" strokeDasharray="2 3" />
        </g>
      );
    case 'scallop': {
      const pts = Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        const r = i % 2 ? 52 : 57;
        return `${60 + Math.cos(a) * r},${60 + Math.sin(a) * r}`;
      }).join(' ');
      return (
        <g>
          <polygon points={pts} fill="#FFFDF6" stroke={c} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="60" cy="60" r="44" fill="none" stroke={c} strokeWidth="1.4" />
        </g>
      );
    }
    case 'hex':
      return (
        <g>
          <polygon points="60,4 110,32 110,88 60,116 10,88 10,32" fill="#FFFDF6" stroke={c} strokeWidth="3" strokeLinejoin="round" />
          <polygon points="60,14 101,37 101,83 60,106 19,83 19,37" fill="none" stroke={c} strokeWidth="1.3" strokeDasharray="3 2" />
        </g>
      );
    default:
      return (
        <g>
          <rect x="6" y="6" width="108" height="108" rx="4" fill="#FFFDF6" stroke={c} strokeWidth="3" strokeDasharray="7 3" />
          <rect x="14" y="14" width="92" height="92" rx="3" fill="none" stroke={c} strokeWidth="1.4" />
        </g>
      );
  }
}

export default function StampArt({ stamp, stamped }: { stamp: Stamp; stamped: boolean }) {
  return (
    <svg viewBox="0 0 120 120" className={`stamp-art ${stamped ? 'is-stamped' : ''}`} aria-hidden>
      <Frame shape={stamp.shape} c={stamp.color} />
      <g transform="translate(15 10) scale(0.75)">
        <Art id={stamp.id} c={stamp.color} />
      </g>
      <text x="60" y="96" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={stamp.color} fontFamily="'Plus Jakarta Sans', sans-serif" letterSpacing=".5">
        SAN FRANCISCO
      </text>
    </svg>
  );
}
