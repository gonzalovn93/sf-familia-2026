import type { Vehicle } from '../../data/itinerary';
import { CoupleFaceSvg } from '../CoupleAvatar';

/**
 * Gonza & Anita's travelling avatar, drawn in SCREEN pixels around (0,0)
 * (the parent applies translate(x,y) scale(1/k)). The body can be flipped
 * horizontally while the faces stay readable.
 */
export function VehicleSprite({ type, flip }: { type: Vehicle; flip: boolean }) {
  return (
    <g className={`vehicle vehicle-${type}`}>
      <ellipse cx="0" cy="2" rx="24" ry="5" fill="rgba(40,30,10,.22)" />
      <g transform={flip ? 'scale(-1,1)' : undefined}>
        {type === 'cablecar' && <CableCar flip={flip} />}
        {type === 'car' && <FamilyCar />}
        {type === 'walk' && <Shoes />}
      </g>
      <g className="vehicle-face">
        <CoupleFaceSvg r={type === 'walk' ? 17 : 14} cx={0} cy={type === 'walk' ? -24 : type === 'car' ? -40 : -47} ringWidth={3} />
      </g>
    </g>
  );
}

function CableCar({ flip }: { flip: boolean }) {
  return (
    <g stroke="#3b2a1a" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M4 -32 L12 -44" strokeWidth="2" />
      <circle cx="12" cy="-44" r="1.8" fill="#3b2a1a" />
      <rect x="-27" y="-33" width="54" height="7" rx="3" fill="#7B4B2A" />
      <rect x="-25" y="-27" width="50" height="22" rx="3" fill="#C0392B" />
      {[-21, -10, 1, 12].map((x) => (
        <rect key={x} x={x} y="-24" width="9" height="9" rx="1.5" fill="#FDF8EF" />
      ))}
      <rect x="-25" y="-13" width="50" height="3" fill="#D9A441" stroke="none" />
      <text
        x="0"
        y="-6.5"
        textAnchor="middle"
        fontSize="5"
        fill="#FDF8EF"
        stroke="none"
        fontWeight="800"
        transform={flip ? 'scale(-1,1)' : undefined}
      >
        POWELL-HYDE
      </text>
      <circle cx="-14" cy="-3" r="4" fill="#2B211C" />
      <circle cx="14" cy="-3" r="4" fill="#2B211C" />
    </g>
  );
}

function FamilyCar() {
  return (
    <g stroke="#3b2a1a" strokeWidth="1.4" strokeLinejoin="round">
      <rect x="-12" y="-33" width="22" height="4" rx="1.5" fill="#D9A441" />
      <path d="M-26 -8 L-26 -16 Q-25 -21 -18 -22 L-12 -29 Q-9 -31 -4 -31 L8 -31 Q13 -31 16 -27 L21 -21 Q27 -20 28 -14 L28 -8 Z" fill="#2E7D9A" />
      <path d="M-10 -22 L-5 -28 L2 -28 L2 -22 Z M5 -22 L5 -28 L11 -28 L16 -22 Z" fill="#DDF1F5" />
      <rect x="-26" y="-14" width="54" height="2.5" fill="#FDF8EF" stroke="none" />
      <circle cx="25" cy="-15" r="2" fill="#F2C94C" />
      <circle cx="-15" cy="-6" r="5.5" fill="#2B211C" />
      <circle cx="-15" cy="-6" r="2" fill="#bbb" />
      <circle cx="16" cy="-6" r="5.5" fill="#2B211C" />
      <circle cx="16" cy="-6" r="2" fill="#bbb" />
    </g>
  );
}

function Shoes() {
  return (
    <g className="shoes">
      <ellipse className="shoe-l" cx="-7" cy="-3" rx="6" ry="3.4" fill="#B85332" stroke="#3b2a1a" strokeWidth="1.2" />
      <ellipse className="shoe-r" cx="7" cy="-3" rx="6" ry="3.4" fill="#144237" stroke="#3b2a1a" strokeWidth="1.2" />
    </g>
  );
}
