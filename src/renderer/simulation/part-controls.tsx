import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { partDef } from '@parts/registry';
import type { Box, ControlDef } from '@parts/types';
import type { PartInstance } from '@shared/project-schema';
import { partName } from '../circuit/names';
import { useProject } from '../stores/project';
import { setControl } from '../stores/simulation';
import { Button, IconButton, Switch } from '../ui/controls';
import { CloseIcon } from '../ui/icons';
import { placeControls, type Place, type Seen } from './control-place';
import { Phone } from './phone';
import { holdProps, Keys, Remote, Stick } from './special-controls';

const WIDTH = 270;
const ROW = 74;
const PANELS = { remote: { height: 452 }, stick: { height: 300 }, phone: { height: 520 }, keypad: { height: 336 } };

/** Sliders and switches of a sensor, right next to it. The values stay with the project. */
export function PartControls({
  part,
  box,
  others,
  area,
  onClose,
}: {
  part: PartInstance;
  box: Box;
  /** The other parts, which should stay visible. */
  others: readonly Seen[];
  area: { width: number; height: number };
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { controls = [], panel } = partDef(part.type);
  const height = panel ? PANELS[panel].height : 58 + controls.length * ROW;
  const now = useRef<{ part: string; index: number } | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  // It stays at its side of the part while the circuit turns, unless it would hide much there.
  useLayoutEffect(() => {
    const found = placeControls(
      box,
      others,
      { width: WIDTH, height },
      area,
      now.current?.part === part.id ? now.current.index : null,
    );
    now.current = { part: part.id, index: found.index };
    setPlace((before) =>
      before?.left === found.left && before.top === found.top ? before : { left: found.left, top: found.top },
    );
  }, [box, others, height, area, part.id]);
  const change = (control: ControlDef, value: number) => {
    useProject.getState().setProp(part.id, control.id, value);
    setControl(part.id, control.id, value);
  };
  return (
    <section
      className="part-controls"
      style={{ ...place, width: WIDTH }}
      aria-label={partName(t, part.type)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
    >
      <header>
        <h3>{partName(t, part.type)}</h3>
        <IconButton kind="plain" label={t('common.close')} onClick={onClose}>
          <CloseIcon size={18} />
        </IconButton>
      </header>
      {panel === 'remote' && <Remote part={part.id} />}
      {panel === 'stick' && <Stick part={part.id} />}
      {panel === 'phone' && <Phone part={part.id} />}
      {panel === 'keypad' && <Keys part={part} />}
      {(panel ? [] : controls).map((control) => {
        const label = t(`parts.${part.type}.controls.${control.id}`);
        if (control.kind === 'press')
          return (
            <Button key={control.id} className="hold-button" {...holdProps(part.id, control.id)}>
              {label}
            </Button>
          );
        const value = Number(part.props[control.id] ?? control.default);
        if (control.kind === 'choice') {
          const name = (option: number) => t(`parts.${part.type}.options.${control.id}.${option}`);
          return (
            <div key={control.id} className="control-row" role="group" aria-label={label}>
              <span>
                {label}
                <output>{name(value)}</output>
              </span>
              <div className="control-choices">
                {control.options?.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-label={name(option.value)}
                    aria-pressed={option.value === value}
                    style={{ background: option.swatch }}
                    onClick={() => change(control, option.value)}
                  />
                ))}
              </div>
            </div>
          );
        }
        return control.kind === 'toggle' ? (
          <div key={control.id} className="control-row toggle">
            <span>{label}</span>
            <Switch label={label} checked={value > 0} onChange={(on) => change(control, on ? 1 : 0)} />
          </div>
        ) : (
          <div key={control.id} className="control-row">
            <span>
              {label}
              <output>
                {value}
                {control.unit ? ` ${control.unit}` : ''}
              </output>
            </span>
            <input
              type="range"
              aria-label={label}
              min={control.min}
              max={control.max}
              step={control.step ?? 1}
              value={value}
              onChange={(event) => change(control, Number(event.target.value))}
            />
          </div>
        );
      })}
    </section>
  );
}
