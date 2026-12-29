import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PartArtView } from '@parts/art-registry';
import type { LiveState } from '@parts/art-types';
import { defaultProps } from '@parts/registry';
import { CircuitPicture } from '../circuit/circuit-picture';
import { VoltmeterPicture } from '../simulation/probe-art';
import { circuitOf, wirePathsOf } from './pages';

/** The pictures fill the top of the card, 200 by 130. */
function Picture({ view = '0 0 200 130', full, children }: { view?: string; full?: boolean; children: ReactNode }) {
  return (
    <svg
      className={full ? 'card-picture full' : 'card-picture'}
      viewBox={view}
      preserveAspectRatio={full ? 'xMidYMid slice' : 'xMidYMid meet'}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const Sign = ({ x, y, plus }: { x: number; y: number; plus: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="17" fill={plus ? '#d9362b' : '#343a46'} stroke="#fff" strokeWidth="3" />
    <path d={plus ? 'M-8 0H8M0 -8V8' : 'M-8 0H8'} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </g>
);

const SHINING: ReadonlyMap<string, LiveState> = new Map([
  ['key', { on: true }],
  ['lamp', { brightness: 1 }],
  ['led1', { brightness: 1 }],
]);
const Circuit = ({ name, view, full }: { name: string; view: string; full?: boolean }) => (
  <Picture view={view} full={full ?? false}>
    <CircuitPicture circuit={circuitOf(name)} states={SHINING} wirePaths={wirePathsOf(name)} />
  </Picture>
);

const Text = ({
  x,
  y,
  size = 15,
  color,
  children,
}: Record<'x' | 'y', number> & { size?: number; color: string; children: string }) => (
  <text x={x} y={y} fontSize={size} fontWeight="600" fill={color} textAnchor="middle">
    {children}
  </text>
);

function Percent() {
  const { i18n } = useTranslation();
  const show = new Intl.NumberFormat(i18n.language, { style: 'percent' }).format(0.5);
  return (
    <Picture>
      <circle cx="100" cy="65" r="46" fill="none" stroke="#fff" strokeWidth="15" />
      <circle
        cx="100"
        cy="65"
        r="46"
        fill="none"
        stroke="#0f7a44"
        strokeWidth="15"
        strokeLinecap="round"
        pathLength="100"
        strokeDasharray="50 100"
        transform="rotate(-90 100 65)"
      />
      <Text x={100} y={73} size={23} color="#0b4a2a">
        {show}
      </Text>
    </Picture>
  );
}

/** Pages about a subject; the page of a part shows the part. */
export const CARD_PICTURES: Partial<Record<string, () => ReactNode>> = {
  electricity: () => <Circuit name="lamp" view="-80 90 640 460" />,
  polarity: () => (
    <Picture full>
      <g transform="translate(78 108) scale(1.1)">
        <PartArtView type="battery" props={defaultProps('battery')} />
      </g>
      <Sign x={42} y={86} plus={false} />
      <Sign x={160} y={86} plus />
    </Picture>
  ),
  voltmeter: () => <VoltmeterPicture size={150} />,
  pins: () => (
    <Picture full view="205 0 160 104">
      <PartArtView type="uno" props={defaultProps('uno')} />
      {[13, 12, 11].map((pin, index) => (
        <circle key={pin} className="pin-mark" cx={228 + 40 * index} cy="20" r="13" />
      ))}
    </Picture>
  ),
  signals: () => (
    <Picture>
      <rect x="12" y="9" width="176" height="112" rx="14" fill="#17233f" />
      <path d="M26 65H174" stroke="#51607F" strokeWidth="2" strokeDasharray="4 6" />
      <g fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 52H52V24H88V52H124V24H160V52H172" stroke="#FFD35C" />
        <path d="M28 104C48 104 50 80 70 80S94 106 114 106 140 78 172 80" stroke="#6FE0B0" />
      </g>
    </Picture>
  ),
  levels: () => (
    <Picture>
      <rect x="12" y="9" width="176" height="112" rx="14" fill="#17233f" />
      <path d="M54 34H174M54 96H174" stroke="#51607F" strokeWidth="2" strokeDasharray="4 6" />
      <path d="M58 96H80V34H116V96H150V34H172" fill="none" stroke="#FFD35C" strokeWidth="6" strokeLinejoin="round" />
      <Text x={35} y={40} size={17} color="#fff">
        5V
      </Text>
      <Text x={35} y={102} size={17} color="#fff">
        0V
      </Text>
    </Picture>
  ),
  firstCircuit: () => <Circuit full name="led" view="60 128 400 240" />,
  percent: Percent,
  degrees: () => (
    <Picture>
      <path d="M58 20a11 11 0 0 1 22 0v56a20 20 0 1 1-22 0z" fill="#fff" stroke="#8a93a6" strokeWidth="3" />
      <path d="M69 52V92" stroke="#d9362b" strokeWidth="9" strokeLinecap="round" />
      <circle cx="69" cy="93" r="12" fill="#d9362b" />
      <path d="M88 26h9M88 42h6M88 58h9M88 74h6" stroke="#8a93a6" strokeWidth="3" strokeLinecap="round" />
      <Text x={136} y={74} size={25} color="#17233f">
        25 °C
      </Text>
    </Picture>
  ),
  steps: () => (
    <Picture>
      <circle cx="100" cy="65" r="51" fill="#fff" />
      <path d="M100 65V14A51 51 0 0 1 151 65z" fill="#ffd35c" />
      <path
        d={Array.from({ length: 24 }, (_, tick) => {
          const angle = (tick * Math.PI) / 12;
          const at = (radius: number) => `${100 + radius * Math.sin(angle)} ${65 - radius * Math.cos(angle)}`;
          return `M${at(tick % 6 === 0 ? 40 : 45)}L${at(51)}`;
        }).join('')}
        stroke="#17233f"
        strokeWidth="2"
      />
      <path d="M100 65H138" stroke="#0b66e4" strokeWidth="7" strokeLinecap="round" />
      <circle cx="100" cy="65" r="9" fill="#17233f" />
      <Text x={80} y={91} size={16} color="#17233f">
        90°
      </Text>
    </Picture>
  ),
};
