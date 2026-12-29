import { useTranslation } from 'react-i18next';
import { partDef } from '@parts/registry';
import { BOARD_TYPES, boardOf, isBoard } from '@shared/circuit/board';
import {
  changeBoard,
  duplicatePart,
  removePart,
  removeWire,
  rotatePart,
  setProp,
  setWireColor,
  tidyBoard,
  WIRE_COLORS,
} from '@shared/circuit/edit';
import { endPosition, partBox } from '@shared/circuit/geometry';
import type { Box } from '@parts/types';
import type { Circuit } from '@shared/project-schema';
import { useCircuitUi } from '../stores/circuit';
import { showMessage } from '../stores/message';
import { openLibrary } from '../stores/nav';
import { useProject } from '../stores/project';
import { useSettings } from '../stores/settings';
import { CopyIcon, RotateIcon, TrashIcon } from '../ui/icons';
import { partName } from './names';
import type { Edges } from './panels';
import { toScreen, type Viewport } from './viewport';

/** Side of the selected part where the menu does not cover it. */
function placeBeside(
  box: Box,
  view: Viewport,
  area: { width: number; height: number },
  edges: Edges,
  width: number,
  height: number,
) {
  const end = area.width - edges.right;
  const a = toScreen(view, box);
  const b = toScreen(view, { x: box.x + box.width, y: box.y + box.height });
  const top = Math.max(12, Math.min((a.y + b.y) / 2 - height / 2, area.height - height - 12));
  if (a.x - width - 16 >= edges.left) return { left: a.x - width - 16, top };
  if (b.x + width + 16 <= end) return { left: b.x + 16, top };
  const left = Math.max(edges.left, Math.min((a.x + b.x) / 2 - width / 2, end - width));
  if (b.y + height + 16 <= area.height) return { left, top: b.y + 16 };
  return { left, top: Math.max(12, a.y - height - 16) };
}

export function rotateSelected(circuit: Circuit, id: string, message: string): void {
  const turned = rotatePart(circuit, id);
  if (turned) useProject.getState().changeCircuit(tidyBoard(turned));
  else showMessage(message);
}

export function PartMenu({
  circuit,
  view,
  area,
  edges,
}: {
  circuit: Circuit;
  view: Viewport;
  area: { width: number; height: number };
  edges: Edges;
}) {
  const { t } = useTranslation();
  const { selection, select } = useCircuitUi();
  const change = useProject((state) => state.changeCircuit);
  if (!selection) return null;

  if (selection.kind === 'wire') {
    const wire = circuit.wires.find((item) => item.id === selection.id);
    if (!wire) return null;
    const [a, b] = [endPosition(circuit, wire.from)!, endPosition(circuit, wire.to)!];
    const box = {
      x: Math.min(a.x, b.x) - 12,
      y: Math.min(a.y, b.y),
      width: Math.abs(a.x - b.x) + 24,
      height: Math.abs(a.y - b.y),
    };
    const place = placeBeside(box, view, area, edges, 236, 130);
    return (
      <div className="part-menu" style={place} role="group" aria-label={t('circuit.wire')}>
        <div className="part-menu-head">
          <strong>{t('circuit.wire')}</strong>
        </div>
        <div className="swatches wide">
          {WIRE_COLORS.map((color, index) => (
            <button
              key={color}
              type="button"
              aria-label={t('circuit.colorNumber', { number: index + 1 })}
              aria-pressed={wire.color.toUpperCase() === color.toUpperCase()}
              style={{ background: color }}
              onClick={() => change(setWireColor(circuit, wire.id, color))}
            />
          ))}
        </div>
        <div className="part-actions">
          <button
            type="button"
            onClick={() => {
              select(null);
              change(removeWire(circuit, wire.id));
            }}
          >
            <TrashIcon />
            {t('common.delete')}
          </button>
        </div>
      </div>
    );
  }

  const part = circuit.parts.find((item) => item.id === selection.id);
  if (!part) return null;
  const settings = partDef(part.type).settings ?? [];
  const choices = settings.filter((setting) => !setting.options.every((option) => option.swatch));
  const place = placeBeside(
    partBox(part),
    view,
    area,
    edges,
    236,
    118 + 46 * (choices.length + (isBoard(part.type) ? 1 : 0)),
  );
  return (
    <div className="part-menu" style={place} role="group" aria-label={partName(t, part.type)}>
      <div className="part-menu-head">
        <span className="part-title">
          <strong>{partName(t, part.type)}</strong>
          <button
            type="button"
            className="part-question"
            aria-label={t('library.read')}
            title={t('library.read')}
            onClick={() => openLibrary(part.type)}
          >
            ?
          </button>
        </span>
        {settings
          .filter((setting) => setting.options.every((option) => option.swatch))
          .map((setting) => (
            <span key={setting.id} className="swatches">
              {setting.options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-label={t(`parts.${part.type}.options.${setting.id}.${option.value}`)}
                  aria-pressed={part.props[setting.id] === option.value}
                  style={{ background: option.swatch }}
                  onClick={() => change(setProp(circuit, part.id, setting.id, option.value))}
                />
              ))}
            </span>
          ))}
      </div>
      {isBoard(part.type) && (
        <div className="choices" role="group" aria-label={t('circuit.boardKind')}>
          {BOARD_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={part.type === type}
              onClick={() => {
                if (type === part.type) return;
                const next = changeBoard(circuit, type);
                change(next);
                void useSettings.getState().update({ board: type });
                select({ kind: 'part', id: boardOf(next)!.id });
              }}
            >
              {t(`circuit.boardShort.${type}`)}
            </button>
          ))}
        </div>
      )}
      {choices.map((setting) => (
        <div
          key={setting.id}
          className="choices"
          role="group"
          aria-label={t(`parts.${part.type}.settings.${setting.id}`)}
        >
          {setting.options.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={part.props[setting.id] === option.value}
              onClick={() => change(setProp(circuit, part.id, setting.id, option.value))}
            >
              {option.text ?? t(`parts.${part.type}.options.${setting.id}.${option.value}`)}
            </button>
          ))}
        </div>
      ))}
      <div className="part-actions">
        <button type="button" onClick={() => rotateSelected(circuit, part.id, t('circuit.cannotTurn'))}>
          <RotateIcon />
          {t('circuit.turn')}
        </button>
        {!isBoard(part.type) && (
          <>
            <button
              type="button"
              onClick={() => {
                const copy = duplicatePart(circuit, part.id);
                if (!copy) return;
                change(copy.circuit);
                select({ kind: 'part', id: copy.part.id });
              }}
            >
              <CopyIcon />
              {t('circuit.duplicate')}
            </button>
            <button
              type="button"
              onClick={() => {
                select(null);
                change(removePart(circuit, part.id));
              }}
            >
              <TrashIcon />
              {t('common.delete')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
