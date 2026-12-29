import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sendMessage, useSimulation } from '../stores/simulation';
import { IconButton } from '../ui/controls';
import { UploadIcon } from '../ui/icons';

/** The letters most apps for remote-controlled cars can send, with the turn of the arrow. */
const ARROWS = [
  { letter: 'F', name: 'forward', turn: 0, column: 2, row: 1 },
  { letter: 'L', name: 'left', turn: -90, column: 1, row: 2 },
  { letter: 'R', name: 'right', turn: 90, column: 3, row: 2 },
  { letter: 'B', name: 'back', turn: 180, column: 2, row: 3 },
] as const;
const STOP = 'S';

/** What a phone near the Bluetooth module can do: arrow keys, on and off, and text in both directions. */
export function Phone({ part }: { part: string }) {
  const { t } = useTranslation();
  const running = useSimulation((state) => state.state === 'running');
  const state = useSimulation((all) => all.states.get(part));
  const [written, setWritten] = useState('');
  const paper = useRef<HTMLDivElement>(null);
  /** The arrow that is held down. */
  const held = useRef('');
  const linked = running && Boolean(state?.['on']);
  const text = String(state?.['text'] ?? '');
  useEffect(() => {
    paper.current?.scrollTo({ top: paper.current.scrollHeight });
  }, [text]);

  const down = (letter: string) => {
    if (held.current === letter) return;
    held.current = letter;
    sendMessage(part, letter);
  };
  const up = () => {
    if (held.current) sendMessage(part, STOP);
    held.current = '';
  };
  const isKey = (key: string) => key === ' ' || key === 'Enter';
  return (
    <div className="phone" role="group" aria-label={t('simulation.phone.title')}>
      <p className={`phone-link${linked ? ' on' : ''}`} role="status">
        <i />
        {t(`simulation.phone.${linked ? 'linked' : running ? 'noPower' : 'notStarted'}`)}
      </p>
      <div ref={paper} className={`phone-text${text ? '' : ' empty'}`} aria-label={t('simulation.phone.received')}>
        {text || t('simulation.phone.empty')}
      </div>
      <div className="phone-pad">
        {ARROWS.map(({ letter, name, turn, column, row }) => (
          <button
            key={letter}
            type="button"
            aria-label={t(`simulation.phone.${name}`)}
            style={{ gridColumn: column, gridRow: row }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              down(letter);
            }}
            onPointerUp={up}
            onPointerCancel={up}
            onBlur={up}
            onKeyDown={(event) => isKey(event.key) && down(letter)}
            onKeyUp={(event) => isKey(event.key) && up()}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" style={{ transform: `rotate(${turn}deg)` }} aria-hidden>
              <path d="M8 2 14.5 13H1.5z" fill="currentColor" />
            </svg>
            <small>{letter}</small>
          </button>
        ))}
        <button
          type="button"
          className="stop"
          aria-label={t('simulation.phone.stop')}
          style={{ gridColumn: 2, gridRow: 2 }}
          onClick={() => sendMessage(part, STOP)}
        >
          <svg width="13" height="13" aria-hidden>
            <rect width="13" height="13" rx="2" fill="currentColor" />
          </svg>
          <small>{STOP}</small>
        </button>
      </div>
      <div className="phone-switches">
        {(['1', '0'] as const).map((letter) => (
          <button key={letter} type="button" onClick={() => sendMessage(part, letter)}>
            {t(`simulation.phone.${letter === '1' ? 'on' : 'off'}`)}
            <small>{letter}</small>
          </button>
        ))}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (written) sendMessage(part, written);
          setWritten('');
        }}
      >
        <input
          value={written}
          maxLength={60}
          aria-label={t('simulation.phone.write')}
          placeholder={t('simulation.phone.write')}
          onChange={(event) => setWritten(event.target.value)}
        />
        <IconButton type="submit" label={t('simulation.send')} disabled={!written}>
          <UploadIcon size={18} />
        </IconButton>
      </form>
    </div>
  );
}
