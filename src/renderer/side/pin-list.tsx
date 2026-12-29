import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { boardRows, type BoardRow } from '@shared/circuit/board-rows';
import type { Circuit } from '@shared/project-schema';
import { boardPinName, partName, pinName } from '../circuit/names';
import { useCircuitUi } from '../stores/circuit';

/** The connected pins of the board with their parts, then the free ones. In the circuit a click shows the whole path. */
export function PinList({ circuit, showsPath }: { circuit: Circuit; showsPath: boolean }) {
  const { t } = useTranslation();
  const { shownPin, showPin } = useCircuitUi();
  const { parts, wires } = circuit;
  const rows = useMemo(() => boardRows({ parts, wires }), [parts, wires]);

  const used = rows.filter((row) => row.color);
  const free = rows.filter((row) => !row.color);

  const namesOf = ({ supply, parts: count, target }: BoardRow) => {
    if (supply)
      return [
        t(supply === 'ground' ? 'circuit.groundLine' : 'circuit.powerLine'),
        t('circuit.partsConnected', { count }),
      ];
    if (target) return [partName(t, target.type), pinName(t, target.type, target.pin)];
    return [t('circuit.openEnd'), t('circuit.openEndText')];
  };
  return (
    <div className="pin-list" role="group" aria-label={t('circuit.pins')}>
      <ul className="connections">
        {used.map((row) => {
          const [name, leg] = namesOf(row);
          const content = (
            <>
              <b>{boardPinName(row.pin)}</b>
              <span>
                <strong className="ellipsis">{name}</strong>
                <small className="ellipsis">{leg}</small>
              </span>
            </>
          );
          const style = { '--wire': row.color } as React.CSSProperties;
          return (
            <li key={row.pin}>
              {showsPath ? (
                <button
                  type="button"
                  className="connection"
                  style={style}
                  aria-pressed={shownPin === row.pin}
                  onClick={() => showPin(shownPin === row.pin ? null : row.pin)}
                >
                  {content}
                </button>
              ) : (
                <div className="connection" style={style}>
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {free.length > 0 && (
        <>
          <h3>{t('pinField.free')}</h3>
          <ul className="free-pins">
            {free.map((row) => (
              <li key={row.pin} className="free-pin">
                {boardPinName(row.pin)}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
