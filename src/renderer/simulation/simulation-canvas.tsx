import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { shapeOf } from '@parts/keypad/keys';
import { partDef } from '@parts/registry';
import type { Box } from '@parts/types';
import type { Issue } from '@shared/checks';
import { partBox } from '@shared/circuit/geometry';
import { allWirePoints } from '@shared/circuit/routes';
import type { Circuit, PartInstance } from '@shared/project-schema';
import { issueText } from '../checks/issues';
import { CircuitPicture } from '../circuit/circuit-picture';
import { partName } from '../circuit/names';
import { PinChips } from '../circuit/pin-chips';
import { fitAround, scaleOf, textScale, thingsOf, toScreen, transformOf } from '../circuit/viewport';
import { useSimulation } from '../stores/simulation';
import { WarningIcon } from '../ui/icons';
import { useVoltmeter } from '../stores/voltmeter';
import { PartControls } from './part-controls';
import { explainingNotes, isAdjustable, isLarge, pressControl, usePress, useShortWires } from './pressing';
import { VoltmeterPanel, VoltmeterProbes } from './voltmeter';

/** Room for the buttons at the bottom. */
export const BOTTOM = 84;
/** Room for the voltmeter with its cables. */
const METER_TOP = 96;

/** A push button of the circuit or a key, pressed on the drawing. */
function PressArea({ part, control, box, label }: { part: PartInstance; control: string; box: Box; label: string }) {
  const { locked, down, up, release, lock, keys } = usePress(part.id, control);
  return (
    <rect
      {...box}
      rx="10"
      className="press-area"
      data-control={part.type}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={locked}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        if (down()) event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={(event) => {
        if (event.button === 0) up();
      }}
      onPointerCancel={release}
      onContextMenu={(event) => {
        event.preventDefault();
        lock();
      }}
      {...keys}
    />
  );
}

const hasKeys = ({ type }: PartInstance): boolean => partDef(type).panel === 'keypad';
/** The keys of a keypad are large enough to be pressed on the drawing. */
function KeyAreas({ part }: { part: PartInstance }) {
  const { t } = useTranslation();
  return (
    <g
      transform={`translate(${part.x} ${part.y}) rotate(${part.rotation})`}
      role="group"
      aria-label={partName(t, part.type)}
    >
      {shapeOf(part.props).keys.map(({ label, box }) => (
        <PressArea key={label} part={part} control={label} box={box} label={t('simulation.key', { key: label })} />
      ))}
    </g>
  );
}

export function SimulationCanvas({ circuit, issues }: { circuit: Circuit; issues: Issue[] }) {
  const { t } = useTranslation();
  const area = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [open, setOpen] = useState<string | null>(null);
  const states = useSimulation((state) => state.states);

  useEffect(() => {
    const watcher = new ResizeObserver(([entry]) => setSize(entry!.contentRect));
    watcher.observe(area.current!);
    return () => watcher.disconnect();
  }, []);

  // Sliders change the parts all the time; the picture only moves when a part does.
  const place = circuit.parts.map((part) => `${part.x},${part.y},${part.rotation}`).join();
  const measuring = useVoltmeter((state) => state.probes !== null);
  const view = useMemo(
    () => {
      const top = measuring ? METER_TOP : 0;
      const height = Math.max(100, size.height - BOTTOM - top);
      const text = textScale();
      // The switch for the view covers the corner at the top.
      const covered = { x: size.width - 182 * text, y: -top, width: 182 * text, height: 68 * text };
      const things = thingsOf(circuit.parts.map(partBox), allWirePoints(circuit).values());
      const fitted = fitAround(things, size.width, height, [covered], 1.4, 14);
      return { ...fitted, y: fitted.y + top };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [place, size, measuring],
  );
  const parts = new Map(circuit.parts.map((part) => [part.id, part]));
  const notes = explainingNotes(circuit, issues);
  const glow = useShortWires(issues);
  const onScreen = (part: PartInstance) => {
    const box = partBox(part);
    return { ...toScreen(view, box), width: box.width * scaleOf(view), height: box.height * scaleOf(view) };
  };
  const opened = open ? parts.get(open) : undefined;

  return (
    <div ref={area} className="simulation-canvas">
      {size.width > 0 && (
        <svg role="group" aria-label={t('simulation.circuit')} onPointerDown={() => setOpen(null)}>
          <g transform={transformOf(view)}>
            <CircuitPicture circuit={circuit} states={states} glowWires={glow} />
            <PinChips circuit={circuit} />
            {circuit.parts
              .map((part) => ({ part, control: pressControl(part) }))
              .map(
                ({ part, control }) =>
                  control && (
                    <PressArea
                      key={part.id}
                      part={part}
                      control={control}
                      box={partBox(part)}
                      label={t('simulation.press', { part: partName(t, part.type) })}
                    />
                  ),
              )}
            {circuit.parts.filter(hasKeys).map((part) => (
              <KeyAreas key={part.id} part={part} />
            ))}
            {circuit.parts
              .filter((part) => isAdjustable(part) && !hasKeys(part))
              .map((part) => (
                <rect
                  key={part.id}
                  {...partBox(part)}
                  rx="10"
                  className="adjust-area"
                  data-control={part.type}
                  role="button"
                  tabIndex={0}
                  aria-label={t('simulation.adjust', { part: partName(t, part.type) })}
                  aria-expanded={open === part.id}
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    setOpen(open === part.id ? null : part.id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') setOpen(open === part.id ? null : part.id);
                  }}
                />
              ))}
            <VoltmeterProbes circuit={circuit} view={view} />
          </g>
        </svg>
      )}
      <VoltmeterPanel circuit={circuit} />
      {notes.map(({ issue, part }, index) => {
        const box = partBox(part);
        const corner = toScreen(view, { x: box.x + box.width / 2, y: box.y });
        return (
          <span key={index} className={`part-note ${issue.level}`} style={{ left: corner.x, top: corner.y }}>
            <WarningIcon size={18} />
            {issueText(t, issue)}
          </span>
        );
      })}
      {opened && (
        <PartControls
          part={opened}
          box={onScreen(opened)}
          others={circuit.parts
            .filter((part) => part !== opened)
            .map((part) => ({ ...onScreen(part), board: isLarge(part) }))}
          area={{ width: size.width, height: size.height - BOTTOM }}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
