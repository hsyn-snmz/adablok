import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PartArtView } from '@parts/art-registry';
import type { LiveState } from '@parts/art-types';
import { partDef, PARTS } from '@parts/registry';
import { LIFE, WALL, type WallGroup } from './alive';
import type { Texts } from './texts';

const PartDialog = lazy(() => import('./part-dialog'));
const GROUPS: WallGroup[] = ['input', 'sensor', 'output', 'motion', 'board'];
/** How far the light reaches, in pixels. */
const REACH = 260;
const ASLEEP: LiveState = { power: false };
const settingsOf = (type: string) =>
  Object.fromEntries([
    ...(PARTS.get(type)!.settings ?? []).map((setting) => [setting.id, setting.default]),
    ...(PARTS.get(type)!.controls ?? []).map((control) => [control.id, control.default]),
  ]) as Record<string, string | number>;

type Wake = (light: number, time: number) => void;

function Sleeper({
  type,
  name,
  join,
  onOpen,
}: {
  type: string;
  name: string;
  join: (type: string, place: HTMLElement, wake: Wake) => () => void;
  onOpen: () => void;
}) {
  const place = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState(ASLEEP);
  const props = useMemo(() => settingsOf(type), [type]);
  const { box } = partDef(type);
  useEffect(() => {
    let awake = false;
    return join(type, place.current!, (light, time) => {
      place.current!.style.setProperty('--light', light.toFixed(2));
      if (light > 0.12) {
        awake = true;
        setState(LIFE[type]?.(time) ?? ASLEEP);
      } else if (awake) {
        awake = false;
        setState(ASLEEP);
      }
    });
  }, [type, join]);
  return (
    <button ref={place} type="button" className="s-part" onClick={onOpen} data-part-type={type}>
      <svg
        viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
        style={{ width: `calc(${box.width} * var(--unit))`, height: `calc(${box.height} * var(--unit))` }}
        aria-hidden="true"
      >
        <PartArtView type={type} props={props} state={state} />
      </svg>
      <span>{name}</span>
    </button>
  );
}

export function Wall({ text }: { text: Texts['parts'] }) {
  const { t } = useTranslation();
  const wall = useRef<HTMLDivElement>(null);
  const lamp = useRef<HTMLDivElement>(null);
  const parts = useRef(new Map<string, { place: HTMLElement; wake: Wake; light: number }>());
  const [group, setGroup] = useState<WallGroup | 'all' | null>(null);
  const lit = useRef(group);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => void (lit.current = group), [group]);

  const join = useMemo(
    () => (type: string, place: HTMLElement, wake: Wake) => {
      parts.current.set(type, { place, wake, light: 0 });
      return () => void parts.current.delete(type);
    },
    [],
  );

  useEffect(() => {
    const host = wall.current!;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    let pointer: { x: number; y: number } | null = null;
    let focused: Element | null = null;
    let last = 0;
    let frame = 0;
    const groupOf = new Map(WALL);
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') pointer = { x: event.clientX, y: event.clientY };
    };
    const leave = () => (pointer = null);
    const focus = () => (focused = document.activeElement?.closest('.s-part:focus-visible') ?? null);
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      // Many parts at once are drawn less often.
      if (!seen || now - last < (lit.current ? 50 : 30)) return;
      last = now;
      const time = calm ? 1 : now / 1000;
      const area = host.getBoundingClientRect();
      const top = Math.max(area.top, 0);
      const bottom = Math.min(area.bottom, innerHeight);
      // Without a mouse the light walks over the part of the wall that is in sight.
      const spot = pointer ?? {
        x: area.left + area.width * (0.5 + 0.42 * Math.sin(time * 0.45)),
        y: top + (bottom - top) * (0.5 + 0.3 * Math.sin(time * 0.71)),
      };
      lamp.current!.style.transform = `translate(${spot.x - area.left}px, ${spot.y - area.top}px)`;
      const places = [...parts.current].map(([type, part]) => ({
        type,
        part,
        box: part.place.getBoundingClientRect(),
      }));
      for (const { type, part, box } of places) {
        const hidden = box.bottom < -40 || box.top > innerHeight + 40;
        const chosen = lit.current === 'all' || lit.current === groupOf.get(type) || part.place === focused;
        // The distance to the edge, so that a large board wakes up as soon as the light touches it.
        const away = Math.hypot(
          Math.max(box.left - spot.x, 0, spot.x - box.right),
          Math.max(box.top - spot.y, 0, spot.y - box.bottom),
        );
        const goal = hidden ? 0 : chosen ? 1 : Math.max(0, 1 - away / REACH);
        const light = Math.abs(goal - part.light) < 0.02 ? goal : part.light + (goal - part.light) * 0.22;
        if (light === 0 && part.light === 0) continue;
        part.light = light;
        part.wake(light, time);
      }
    };
    frame = requestAnimationFrame(step);
    const watcher = new IntersectionObserver(([entry]) => (seen = entry!.isIntersecting));
    watcher.observe(host);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    host.addEventListener('focusin', focus);
    host.addEventListener('focusout', focus);
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('focusin', focus);
      host.removeEventListener('focusout', focus);
    };
  }, []);

  return (
    <section id="parts" className="s-parts">
      <div className="s-head">
        <h2>{text.title}</h2>
        <p>{text.text}</p>
        <div className="s-switches" role="group">
          {(['all', ...GROUPS] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={group === name}
              onClick={() => setGroup(group === name ? null : name)}
            >
              <i aria-hidden="true" />
              {name === 'all' ? text.all : text.groups[name]}
            </button>
          ))}
        </div>
      </div>
      <div ref={wall} className="s-wall">
        <div ref={lamp} className="s-lamp" aria-hidden="true" />
        {WALL.map(([type]) => (
          <Sleeper key={type} type={type} name={t(`parts.${type}.name`)} join={join} onOpen={() => setOpen(type)} />
        ))}
      </div>
      {open && (
        <Suspense fallback={<p className="s-wait floating">{text.loading}</p>}>
          <PartDialog type={open} text={text} onClose={() => setOpen(null)} />
        </Suspense>
      )}
    </section>
  );
}
