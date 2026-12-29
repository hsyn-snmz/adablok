import { useTranslation } from 'react-i18next';
import type { Rulers } from './pages';

const WIDTH = 520;
const TICKS = Array.from({ length: 21 }, (_, index) => index);

function Ruler({ from, to, color, text }: { from: string; to: string; color: string; text: string }) {
  return (
    <g>
      <rect x="-14" width={WIDTH + 28} height="62" rx="12" fill={color} stroke={text} strokeWidth="2" />
      <path
        d={TICKS.map((tick) => `M${(tick * WIDTH) / 20} 2V${tick % 10 === 0 ? 24 : tick % 5 === 0 ? 18 : 11}`).join('')}
        stroke={text}
        strokeWidth="2"
      />
      <g fill={text} fontSize="21" fontWeight="600">
        <text x="-2" y="50">
          {from}
        </text>
        <text x={WIDTH + 2} y="50" textAnchor="end">
          {to}
        </text>
      </g>
    </g>
  );
}

function Mark({ x, text, color }: { x: number; text: string; color: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M0 0L-10 -14H10Z" fill={color} />
      <rect x="-50" y="-56" width="100" height="44" rx="14" fill={color} />
      <text y="-25" textAnchor="middle" fontSize="25" fontWeight="600" fill="#fff">
        {text}
      </text>
    </g>
  );
}

const NUMBER = '#0b66e4';
const PERCENT = '#0f7a44';

const PER_CENT = { to: 100, unit: '%', digits: 0 };

/** Subtract, multiply, divide with the numbers of the picture; steps that change nothing are left out. */
function calculation(
  { from, to, result = PER_CENT }: Rulers,
  value: number,
  show: (value: number, digits?: number) => string,
): string[] {
  const way = Math.abs(value - from);
  const whole = Math.abs(to - from);
  const minus = (a: number, b: number) => `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}`;
  const product = way * result.to;
  const answer = product / whole;
  const rounded = show(answer, result.digits);
  return [
    ...(from === 0 ? [] : [minus(from, value), minus(from, to)]),
    `${show(way)} × ${result.to} = ${show(product)}`,
    ...(whole === 1 ? [] : [`${show(product)} ÷ ${whole} ${rounded === show(answer, 9) ? '=' : '≈'} ${rounded}`]),
  ];
}

/** A number on one ruler and what is worked out of it on the other one, always in line. */
export function RulersView({ rulers, time }: { rulers: Rulers; time: number }) {
  const { i18n } = useTranslation();
  const { from, to, steps, unit, result = PER_CENT } = rulers;
  const show = (number: number, digits = 2) =>
    number.toLocaleString(i18n.language, { useGrouping: false, maximumFractionDigits: digits });
  const upper = (number: number) => `${show(number)}${unit === '°' ? '' : ' '}${unit ?? ''}`.trim();
  const lower = (number: number) => `${show(number, result.digits)} ${result.unit}`.trim();
  const exact = rulers.value(time);
  const value = to > 10 || from > 10 ? Math.round(exact) : exact;
  const share = (value - from) / (to - from);
  const x = share * WIDTH;
  const lines = steps ? calculation(rulers, value, show) : [];
  return (
    <svg viewBox={steps ? '-56 -80 632 510' : '-56 -100 632 400'} aria-hidden="true">
      <path d={`M${x} 0V126`} stroke={PERCENT} strokeWidth="3" strokeDasharray="7 7" />
      <Ruler from={upper(from)} to={upper(to)} color="#D5E6FF" text="#123A78" />
      <Mark x={x} text={upper(value)} color={NUMBER} />
      <g transform="translate(0 150)">
        <Ruler from={lower(0)} to={lower(result.to)} color="#D3F2DC" text="#0B4A2A" />
        <Mark x={x} text={lower(share * result.to)} color={PERCENT} />
      </g>
      {lines.map((line, index) => {
        const last = index === lines.length - 1;
        return (
          time >= 0.6 + index * 1.8 && (
            <g key={line} transform={`translate(${WIDTH / 2} ${236 + index * 48})`}>
              <rect x="-190" width="380" height="42" rx="13" fill={last ? PERCENT : '#fff'} />
              <text y="30" textAnchor="middle" fontSize="24" fontWeight="600" fill={last ? '#fff' : '#17233f'}>
                {last ? `${line} ${result.unit}` : line}
              </text>
            </g>
          )
        );
      })}
    </svg>
  );
}

/** Two short rulers for small pictures. */
export function RulerArt({
  from,
  to,
  share,
  unit = '%',
  end = '100',
}: {
  from: string;
  to: string;
  share: number;
  unit?: string;
  end?: string;
}) {
  return (
    <g transform="scale(.385)">
      <path d={`M${share * WIDTH} 62V160`} stroke={PERCENT} strokeWidth="8" />
      <circle cx={share * WIDTH} cy="66" r="15" fill={NUMBER} />
      <Ruler from={from} to={to} color="#D5E6FF" text="#123A78" />
      <g transform="translate(0 150)">
        <Ruler from={`0 ${unit}`} to={`${end} ${unit}`} color="#fff" text="#0B4A2A" />
        <circle cx={share * WIDTH} cy="0" r="18" fill={PERCENT} />
      </g>
    </g>
  );
}
