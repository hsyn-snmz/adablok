import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Box } from '@parts/types';
import type { Issue } from '@shared/checks';
import type { Circuit, PartInstance } from '@shared/project-schema';
import { issueText } from '../checks/issues';
import { partName } from '../circuit/names';
import { ThreeView } from '../three/lazy-view';
import type { Spot } from '../three/view';
import { WarningIcon } from '../ui/icons';
import { PartControls } from './part-controls';
import { explainingNotes, isAdjustable, isLarge, pressControl, usePress, useShortWires } from './pressing';
import { BOTTOM } from './simulation-canvas';

const MARGIN = { top: 68, bottom: BOTTOM + 12, right: 70 };
const styleOf = ({ x, y, width, height }: Box) => ({ left: x, top: y, width, height });

/** Keys and names for a push button; the mouse finds the part in the 3D view itself. */
function PressSpot({
  part,
  control,
  box,
  spots,
}: {
  part: PartInstance;
  control: string;
  box: Box;
  spots: Map<string, Spot>;
}) {
  const { t } = useTranslation();
  const { locked, down, up, lock, keys } = usePress(part.id, control);
  useEffect(() => {
    spots.set(part.id, { press: down, release: up, rightClick: lock });
  });
  useEffect(() => () => void spots.delete(part.id), [spots, part.id]);
  return (
    <button
      type="button"
      className="three-spot"
      data-control={part.type}
      style={styleOf(box)}
      aria-label={t('simulation.press', { part: partName(t, part.type) })}
      aria-pressed={locked}
      {...keys}
    />
  );
}

/** The running circuit in 3D. The lights, texts and motors are those of the same simulation as in the drawing. */
export function SimulationThree({ circuit, issues }: { circuit: Circuit; issues: Issue[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState<string | null>(null);
  const glow = useShortWires(issues);
  const notes = explainingNotes(circuit, issues);
  // The view reads it when the mouse is used, so a change does not have to draw anything.
  const spots = useRef(new Map<string, Spot>()).current;
  const adjustable = circuit.parts.filter(isAdjustable);
  const toggle = (part: string) => setOpen((now) => (now === part ? null : part));
  useEffect(() => {
    for (const part of adjustable) spots.set(part.id, { click: () => toggle(part.id) });
  });
  const opened = circuit.parts.find((part) => part.id === open);
  return (
    <div className="simulation-canvas">
      <ThreeView circuit={circuit} live glow={glow} margin={MARGIN} spots={spots} onEmpty={() => setOpen(null)}>
        {({ boxOf, size }) => {
          const openedBox = opened && boxOf(opened.id);
          return (
            <>
              {circuit.parts.map((part) => {
                const box = boxOf(part.id);
                const control = pressControl(part);
                if (!box) return null;
                if (control) return <PressSpot key={part.id} part={part} control={control} box={box} spots={spots} />;
                return isAdjustable(part) ? (
                  <button
                    key={part.id}
                    type="button"
                    className="three-spot"
                    data-control={part.type}
                    style={styleOf(box)}
                    aria-label={t('simulation.adjust', { part: partName(t, part.type) })}
                    aria-expanded={open === part.id}
                    onClick={() => toggle(part.id)}
                  />
                ) : null;
              })}
              {notes.map(({ issue, part }, index) => {
                const box = boxOf(part.id);
                return (
                  box && (
                    <span
                      key={index}
                      className={`part-note ${issue.level}`}
                      style={{ left: box.x + box.width / 2, top: box.y }}
                    >
                      <WarningIcon size={18} />
                      {issueText(t, issue)}
                    </span>
                  )
                );
              })}
              {opened && openedBox && (
                <PartControls
                  part={opened}
                  box={openedBox}
                  others={circuit.parts.flatMap((part) => {
                    const box = part === opened ? null : boxOf(part.id);
                    return box ? [{ ...box, board: isLarge(part) }] : [];
                  })}
                  area={{ width: size.width, height: size.height - BOTTOM }}
                  onClose={() => setOpen(null)}
                />
              )}
            </>
          );
        }}
      </ThreeView>
    </div>
  );
}
