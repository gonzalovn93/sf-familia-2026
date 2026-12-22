import { memo, type KeyboardEvent } from 'react';
import { CATEGORY_INFO, LANDMARKS, LANDMARK_BY_ID, daysForLandmark, type TripDay } from '../../data/itinerary';
import { CoupleFaceSvg } from '../CoupleAvatar';

export interface StopPin {
  id: string;
  n: number;
}

const META = Object.fromEntries(
  LANDMARKS.map((l) => {
    const days = daysForLandmark(l.id);
    return [l.id, { days, color: days[0] ? CATEGORY_INFO[days[0].category].color : '#144237' }];
  }),
);

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

interface Props {
  k: number;
  day: TripDay | null;
  stops: StopPin[];
  activeId: string | null;
  large: boolean;
  onPin: (id: string) => void;
}

function PinLabel({ text, y, large }: { text: string; y: number; large: boolean }) {
  const fs = large ? 15 : 12.5;
  const w = Math.min(260, text.length * fs * 0.56 + 20);
  return (
    <g className="pin-label" transform={`translate(0,${y})`} pointerEvents="none">
      <rect x={-w / 2} y={-fs - 8} width={w} height={fs + 12} rx={(fs + 12) / 2} fill="#144237" stroke="#D9A441" strokeWidth="1.5" />
      <text y={-3} textAnchor="middle" fontSize={fs} fill="#FDF8EF" fontWeight="700">
        {text}
      </text>
    </g>
  );
}

function MapPinsInner({ k, day, stops, activeId, large, onPin }: Props) {
  const inv = 1 / k;
  const stopIds = new Set(stops.map((s) => s.id));
  const a11y = (id: string, label: string) => ({
    'data-landmark': id,
    role: 'button',
    tabIndex: 0,
    'aria-label': label,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onPin(id);
      }
    },
  });

  const dotR = day ? 5.5 : clamp(k * 18, 7, 14);
  const homeScale = clamp(k * 1.5, 0.72, 1.1);
  const home = LANDMARK_BY_ID.home;
  const active = activeId ? LANDMARK_BY_ID[activeId] : null;

  return (
    <g className="pins">
      {/* every other landmark as a small dot */}
      {LANDMARKS.filter((l) => l.id !== 'home' && !stopIds.has(l.id)).map((l) => (
        <g
          key={l.id}
          className={`pin-dot ${day ? 'is-faded' : ''}`}
          transform={`translate(${l.x},${l.y}) scale(${inv})`}
          {...(day ? { 'data-landmark': l.id } : a11y(l.id, `${l.name} — ver día`))}
        >
          <circle r={dotR + 5} fill="transparent" />
          <circle r={dotR} fill={META[l.id].color} stroke="#FDF8EF" strokeWidth="2" />
          {dotR >= 10 && (
            <text y={dotR * 0.4} textAnchor="middle" fontSize={dotR * 1.05}>
              {l.emoji}
            </text>
          )}
        </g>
      ))}

      {/* the selected day's numbered, bouncing pins */}
      {stops.map((s, i) => {
        const l = LANDMARK_BY_ID[s.id];
        const isActive = s.id === activeId;
        return (
          <g key={`${day?.date}-${s.id}`} transform={`translate(${l.x},${l.y}) scale(${inv})`} {...a11y(s.id, `${s.n}. ${l.name}`)} className={`pin-stop ${isActive ? 'is-active' : ''}`}>
            <g className="pin-drop" style={{ animationDelay: `${i * 0.12}s` }}>
              <g className="pin-bob">
                <ellipse cx="0" cy="0" rx="7" ry="2.6" fill="rgba(40,30,10,.25)" />
                <path d="M0,0 C-4,-10 -16,-16 -16,-28 A16,16 0 1 1 16,-28 C16,-16 4,-10 0,0 Z" fill="#D9A441" stroke="#7a5716" strokeWidth="1.6" />
                <circle cx="0" cy="-28" r="12" fill="#FDF8EF" />
                <text x="0" y="-22.5" textAnchor="middle" fontSize="15">
                  {l.emoji}
                </text>
                <circle cx="13" cy="-42" r="8.5" fill="#144237" stroke="#FDF8EF" strokeWidth="1.5" />
                <text x="13" y="-38.3" textAnchor="middle" fontSize="10.5" fill="#FDF8EF" fontWeight="800">
                  {s.n}
                </text>
              </g>
            </g>
          </g>
        );
      })}

      {/* 🏠 Home star with Gonza & Anita */}
      <g
        className="pin-home"
        transform={`translate(${home.x},${home.y}) scale(${inv * homeScale})`}
        {...a11y('home', 'Nuestro depa en 150 Van Ness')}
      >
        <path
          className="home-star"
          d="M0,-58 L8.5,-37 L31,-36 L13.5,-22 L19.5,0 L0,-12.5 L-19.5,0 L-13.5,-22 L-31,-36 L-8.5,-37 Z"
          transform="translate(0,-4)"
          fill="#F2C94C"
          stroke="#8a6420"
          strokeWidth="2"
        />
        <CoupleFaceSvg r={17} cx={0} cy={-30} ringWidth={3.5} />
        <g transform="translate(0,6)">
          <rect x="-26" y="-9" width="52" height="16" rx="8" fill="#B85332" stroke="#FDF8EF" strokeWidth="1.5" />
          <text y="3" textAnchor="middle" fontSize="10.5" fill="#FDF8EF" fontWeight="800">
            🏠 Casa
          </text>
        </g>
      </g>

      {/* label of the stop the avatar is visiting */}
      {active && active.id !== 'home' && (
        <g transform={`translate(${active.x},${active.y}) scale(${inv})`}>
          <PinLabel text={active.name} y={-58} large={large} />
        </g>
      )}
    </g>
  );
}

export const MapPins = memo(MapPinsInner);
