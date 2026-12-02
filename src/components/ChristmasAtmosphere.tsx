import React from 'react';

interface ChristmasAtmosphereProps {
  active: boolean;
}

const SNOWFLAKES = [
  { left: '5%', size: 14, delay: '0s', duration: '9.5s', opacity: 0.72 },
  { left: '12%', size: 18, delay: '-2.1s', duration: '12s', opacity: 0.6 },
  { left: '20%', size: 12, delay: '-5.4s', duration: '10.2s', opacity: 0.78 },
  { left: '28%', size: 16, delay: '-1.3s', duration: '13s', opacity: 0.56 },
  { left: '36%', size: 13, delay: '-6.8s', duration: '9.8s', opacity: 0.68 },
  { left: '44%', size: 20, delay: '-3.6s', duration: '13.5s', opacity: 0.5 },
  { left: '52%', size: 12, delay: '-0.9s', duration: '10.6s', opacity: 0.74 },
  { left: '60%', size: 16, delay: '-7.3s', duration: '11.9s', opacity: 0.62 },
  { left: '67%', size: 14, delay: '-4.2s', duration: '10.1s', opacity: 0.7 },
  { left: '74%', size: 18, delay: '-8.1s', duration: '12.6s', opacity: 0.54 },
  { left: '82%', size: 13, delay: '-2.9s', duration: '11.1s', opacity: 0.72 },
  { left: '89%', size: 17, delay: '-5.7s', duration: '11.6s', opacity: 0.6 },
  { left: '95%', size: 12, delay: '-3.1s', duration: '9.9s', opacity: 0.75 },
  { left: '16%', size: 15, delay: '-6.2s', duration: '12.9s', opacity: 0.58 },
  { left: '57%', size: 14, delay: '-4.8s', duration: '11.4s', opacity: 0.64 },
  { left: '85%', size: 16, delay: '-1.8s', duration: '12.2s', opacity: 0.56 },
];

const GARLAND_BULBS = [
  { x: 18, y: 12, color: '#EF4444', delay: '0s' },
  { x: 52, y: 18, color: '#FACC15', delay: '0.45s' },
  { x: 88, y: 15, color: '#22C55E', delay: '0.9s' },
  { x: 124, y: 13, color: '#38BDF8', delay: '0.25s' },
  { x: 160, y: 19, color: '#EF4444', delay: '0.7s' },
  { x: 196, y: 14, color: '#FACC15', delay: '1.15s' },
  { x: 232, y: 14, color: '#22C55E', delay: '0.35s' },
  { x: 268, y: 19, color: '#EF4444', delay: '0.8s' },
  { x: 304, y: 13, color: '#38BDF8', delay: '1.25s' },
  { x: 340, y: 18, color: '#FACC15', delay: '0.55s' },
  { x: 374, y: 12, color: '#22C55E', delay: '1s' },
];

export const ChristmasAtmosphere: React.FC<ChristmasAtmosphereProps> = ({ active }) => {
  if (!active) return null;

  return (
    <>
      {/* Guirlande lumineuse festive fixée tout en haut */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-7 w-full overflow-hidden"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 390 28"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0 3 Q32 14 65 4 T130 4 T195 4 T260 4 T325 4 T390 4"
            fill="none"
            stroke="#14532D"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.85"
          />
          {GARLAND_BULBS.map((bulb, idx) => (
            <g
              key={idx}
              className="christmas-bulb"
              style={{ animationDelay: bulb.delay }}
            >
              <rect
                x={bulb.x - 2}
                y={bulb.y - 6.5}
                width="4"
                height="3.5"
                rx="1"
                fill="#14532D"
              />
              <circle
                cx={bulb.x}
                cy={bulb.y}
                r="7"
                fill={bulb.color}
                opacity="0.24"
              />
              <ellipse
                cx={bulb.x}
                cy={bulb.y}
                rx="3.4"
                ry="4.5"
                fill={bulb.color}
              />
              <circle
                cx={bulb.x - 1}
                cy={bulb.y - 1.4}
                r="1"
                fill="#FFFFFF"
                opacity="0.75"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Flocons de neige vectoriels 6 branches */}
      <div
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden motion-reduce:hidden"
        aria-hidden="true"
      >
        {SNOWFLAKES.map((flake, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className="christmas-snowflake absolute -top-6"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              filter: 'drop-shadow(0 1px 3px rgba(14, 116, 144, 0.25))',
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          >
            <g
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            >
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="3.3" y1="7" x2="20.7" y2="17" />
              <line x1="20.7" y1="7" x2="3.3" y2="17" />
            </g>
            <circle cx="12" cy="12" r="2.2" fill="#BAE6FD" />
          </svg>
        ))}
      </div>
    </>
  );
};
