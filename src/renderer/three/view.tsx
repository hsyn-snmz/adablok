import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { LiveState } from '@parts/art-types';
import type { Box } from '@parts/types';
import type { Circuit } from '@shared/project-schema';
import { blockFontsReady } from '../code/fonts';
import { showMessage } from '../stores/message';
import { useSimulation } from '../stores/simulation';
import { useThree } from '../stores/three';
import { AboveIcon, FitIcon, MinusIcon, PlusIcon } from '../ui/icons';
import { Opening } from './lazy-view';
import { CircuitScene, type Margin } from './scene';

/** What the mouse does on a part. */
export interface Spot {
  /** Held down until `release`; without it a click is enough. */
  press?: () => void;
  release?: () => void;
  click?: () => void;
  rightClick?: () => void;
}
export interface Placing {
  /** Where a part is seen, in pixels of the view. */
  boxOf: (part: string) => Box | null;
  size: { width: number; height: number };
}
export interface ThreeViewProps {
  circuit: Circuit;
  /** The parts do what the simulation says. */
  live?: boolean;
  glow: ReadonlySet<string>;
  framed?: ReadonlySet<string>;
  margin: Margin;
  /** Parts that can be used with the mouse. */
  spots?: ReadonlyMap<string, Spot>;
  /** A click beside all of them. */
  onEmpty?: () => void;
  children?: (placing: Placing) => ReactNode;
}

const NO_STATES: ReadonlyMap<string, LiveState> = new Map();
const NOTHING: ReadonlySet<string> = new Set();
const TURN = 0.16;
/** Shorter ways of the mouse are clicks. */
const SLIP = 5;

export default function ThreeView({
  circuit,
  live = false,
  glow,
  framed = NOTHING,
  margin,
  spots,
  onEmpty,
  children,
}: ThreeViewProps) {
  const { t } = useTranslation();
  const host = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<CircuitScene | null>(null);
  const [, setViews] = useState(0);
  const turned = useThree((state) => state.turned);
  const pressed = useRef<Spot | null>(null);
  const start = useRef<{ x: number; y: number; part: string | null } | null>(null);

  const fail = useCallback(
    (reason?: unknown) => {
      if (reason) console.error(reason);
      useThree.setState({ on: false });
      showMessage(t('three.failed'));
    },
    [t],
  );
  const room = useRef(margin);
  useEffect(() => {
    let made: CircuitScene | null = null;
    let gone = false;
    // The names on the boards are painted once, so their letters have to be there first.
    void blockFontsReady().then(() => {
      if (gone) return;
      try {
        made = new CircuitScene(host.current!, room.current, {
          onView: () => setViews((count) => count + 1),
          onTurn: () => useThree.setState({ turned: true }),
          onLost: () => fail(),
        });
        const { picture } = made;
        useThree.setState({ picture: picture.bind(made) });
        setScene(made);
      } catch (reason) {
        fail(reason);
      }
    });
    return () => {
      gone = true;
      useThree.setState({ picture: null });
      made?.dispose();
    };
  }, [fail]);

  useEffect(() => {
    if (room.current === margin) return;
    room.current = margin;
    scene?.setMargin(margin);
  }, [scene, margin]);
  useEffect(() => {
    try {
      scene?.setCircuit(circuit);
    } catch (reason) {
      fail(reason);
    }
  }, [scene, circuit, fail]);
  useEffect(() => {
    if (!scene) return;
    if (!live) return scene.setStates(NO_STATES);
    scene.setStates(useSimulation.getState().states);
    return useSimulation.subscribe(({ states }, before) => {
      if (states !== before.states) scene.setStates(states);
    });
  }, [scene, live]);
  useEffect(() => {
    scene?.setGlow(glow);
    scene?.setFramed([...framed]);
  }, [scene, circuit, glow, framed]);

  // --- Mouse and keys ------------------------------------------------------------------------------
  const spotAt = (event: { clientX: number; clientY: number }) => {
    const part = spots?.size ? (scene?.pick(event.clientX, event.clientY) ?? null) : null;
    return { part, spot: part ? spots?.get(part) : undefined };
  };
  const onDown = (event: PointerEvent) => {
    const { part, spot } = spotAt(event);
    start.current = { x: event.clientX, y: event.clientY, part: spot ? part : null };
    // A button is held or locked instead of turning the circuit.
    if (event.button === 2 && spot?.rightClick) event.stopPropagation();
    if (event.button !== 0 || !spot?.press) return;
    event.stopPropagation();
    host.current!.setPointerCapture(event.pointerId);
    pressed.current = spot;
    spot.press();
  };
  const onUp = (event: PointerEvent) => {
    const from = start.current;
    if (event.button !== 0 || !from) return;
    start.current = null;
    if (pressed.current) return letGo();
    if (Math.hypot(event.clientX - from.x, event.clientY - from.y) > SLIP) return;
    const spot = from.part ? spots?.get(from.part) : undefined;
    if (spot?.click) spot.click();
    else onEmpty?.();
  };
  const letGo = () => {
    pressed.current?.release?.();
    pressed.current = null;
  };
  const onMove = (event: PointerEvent) => {
    if (event.buttons === 0) host.current!.style.cursor = spotAt(event).spot ? 'pointer' : '';
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (!scene || event.ctrlKey || event.altKey) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => scene.orbit(-TURN, 0),
      ArrowRight: () => scene.orbit(TURN, 0),
      ArrowUp: () => scene.orbit(0, TURN),
      ArrowDown: () => scene.orbit(0, -TURN),
      '+': () => scene.zoom(1.25),
      '-': () => scene.zoom(0.8),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };
  const buttons: [label: string, icon: ReactNode, run: (scene: CircuitScene) => void][] = [
    [t('zoom.out'), <MinusIcon key="out" />, (shown) => shown.zoom(0.8)],
    [t('zoom.in'), <PlusIcon key="in" />, (shown) => shown.zoom(1.25)],
    [t('zoom.fit'), <FitIcon key="fit" size={18} />, (shown) => shown.fit()],
    [t('three.above'), <AboveIcon key="above" />, (shown) => shown.fit(true)],
  ];
  return (
    <>
      <div
        ref={host}
        className="three-canvas"
        role="application"
        aria-label={t('three.circuit')}
        aria-busy={!scene}
        tabIndex={0}
        onPointerDownCapture={onDown}
        onPointerUpCapture={onUp}
        onPointerCancelCapture={letGo}
        onPointerMove={onMove}
        onContextMenu={(event) => {
          event.preventDefault();
          spotAt(event).spot?.rightClick?.();
        }}
        onKeyDown={onKeyDown}
      />
      {!scene && <Opening />}
      {scene &&
        children?.({
          boxOf: (part) => scene.boxOf(part),
          size: { width: host.current!.clientWidth, height: host.current!.clientHeight },
        })}
      {scene && !turned && <p className="three-hint">{t('three.hint')}</p>}
      <div className="zoom-bar three-bar">
        {buttons.map(([label, icon, run]) => (
          <button key={label} type="button" aria-label={label} title={label} onClick={() => scene && run(scene)}>
            {icon}
          </button>
        ))}
      </div>
    </>
  );
}
