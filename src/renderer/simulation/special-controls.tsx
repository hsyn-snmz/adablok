import { useState, type ButtonHTMLAttributes, type KeyboardEvent, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { REMOTE_KEYS } from '@parts/ir-receiver/keys';
import { columnsOf, isDigit, labelsOf } from '@parts/keypad/keys';
import type { PartInstance } from '@shared/project-schema';
import { setControl } from '../stores/simulation';
import { Button } from '../ui/controls';

/** Something that is on while it is held with the mouse or a key. */
export function holdProps(part: string, control: string, value = 1): ButtonHTMLAttributes<HTMLButtonElement> {
  const off = () => setControl(part, control, 0);
  return {
    onPointerDown: (event) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setControl(part, control, value);
    },
    onPointerUp: off,
    onPointerCancel: off,
    onBlur: off,
    onKeyDown: (event) => {
      if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) setControl(part, control, value);
    },
    onKeyUp: (event) => {
      if (event.key === ' ' || event.key === 'Enter') off();
    },
  };
}

export function Remote({ part }: { part: string }) {
  const { t } = useTranslation();
  return (
    <div className="remote" role="group" aria-label={t('simulation.remote')}>
      {REMOTE_KEYS.map(({ label, code }) => (
        <button
          key={code}
          type="button"
          className={/^\d$/.test(label) ? 'digit' : ''}
          {...holdProps(part, 'key', code)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** The keys of a keypad beside the 3D view; on the drawing the keys themselves are pressed. */
export function Keys({ part }: { part: PartInstance }) {
  const { t } = useTranslation();
  const columns = columnsOf(part.props).length;
  return (
    <div
      className="keypad-keys"
      role="group"
      aria-label={t('parts.keypad.name')}
      style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
    >
      {labelsOf(part.props)
        .flat()
        .map((label) => (
          <button
            key={label}
            type="button"
            className={isDigit(label) ? 'digit' : ''}
            aria-label={t('simulation.key', { key: label })}
            {...holdProps(part.id, label)}
          >
            {label}
          </button>
        ))}
    </div>
  );
}

const PAD = 168;
const KNOB = 72;
const REACH = (PAD - KNOB) / 2;
const MIDDLE = { x: 0, y: 0 };
const ARROWS: Record<string, { x: number; y: number }> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

/** The stick follows the mouse or the arrow keys and jumps back to the middle. */
export function Stick({ part }: { part: string }) {
  const { t } = useTranslation();
  const [place, setPlace] = useState(MIDDLE);
  const move = (next: { x: number; y: number }) => {
    setPlace(next);
    setControl(part, 'x', Math.round(50 + 50 * next.x));
    setControl(part, 'y', Math.round(50 + 50 * next.y));
  };
  const follow = (event: PointerEvent<HTMLElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const limit = (value: number) => Math.max(-1, Math.min(1, value / REACH));
    move({ x: limit(event.clientX - box.x - PAD / 2), y: limit(event.clientY - box.y - PAD / 2) });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    move({ x: arrow.x || place.x, y: arrow.y || place.y });
  };
  return (
    <div className="stick">
      <button
        type="button"
        className="stick-pad"
        aria-label={t('simulation.stick')}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        }}
        onPointerMove={follow}
        onPointerUp={() => move(MIDDLE)}
        onPointerCancel={() => move(MIDDLE)}
        onKeyDown={onKeyDown}
        onKeyUp={(event) => ARROWS[event.key] && move(MIDDLE)}
        onBlur={() => move(MIDDLE)}
      >
        <i style={{ transform: `translate(${place.x * REACH}px, ${place.y * REACH}px)` }} />
      </button>
      <Button {...holdProps(part, 'pressed')}>{t('simulation.hold')}</Button>
    </div>
  );
}
