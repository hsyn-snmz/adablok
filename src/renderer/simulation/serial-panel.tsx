import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { connectSerial, serialSpeed, useBoard } from '../stores/board';
import { clearSerial, openSerial, sendSerial, useSimulation } from '../stores/simulation';
import { clearGraph, graphs, useGraph } from '../stores/graph';
import { Button, IconButton, Segmented } from '../ui/controls';
import { CloseIcon, PauseIcon, PlayIcon, TrashIcon } from '../ui/icons';
import { GraphView } from './graph-view';

interface Source {
  text: string;
  speed: number;
  /** Shown while there is no text. */
  empty: string;
  ready: boolean;
  clear: () => void;
  send: (text: string) => void;
}

function useSimulationSource(): Source {
  const { t } = useTranslation();
  const { serial, baudRate, state } = useSimulation();
  return {
    text: serial,
    speed: baudRate > 0 ? nearest(baudRate) : 0,
    empty: t('simulation.serialEmpty'),
    ready: state === 'running',
    clear: clearSerial,
    send: sendSerial,
  };
}

/** Connects with the board while the panel shows it. During an upload the port has to be free. */
function useBoardSource(): Source {
  const { t } = useTranslation();
  const { serial, boards, listening, lost } = useBoard();
  const uploading = useBoard((state) => state.window?.type === 'working');
  const port = listening && !uploading ? boards[0]?.port : undefined;
  useEffect(() => {
    if (!port) return;
    void connectSerial(port);
    return () => void window.api.board.closeSerial();
  }, [port]);
  return {
    text: serial,
    speed: serialSpeed(),
    empty: t(port === undefined ? 'board.none' : lost ? 'board.lost' : 'board.waiting'),
    ready: port !== undefined && !lost,
    clear: () => useBoard.setState({ serial: '' }),
    send: (text) => void window.api.board.sendSerial(text),
  };
}

export function SerialPanel() {
  const { t } = useTranslation();
  const listening = useBoard((state) => state.listening);
  const connected = useBoard((state) => state.boards.length > 0);
  const simulated = useSimulationSource();
  const real = useBoardSource();
  const { text, speed, empty, ready, clear, send } = listening ? real : simulated;
  const title = t(listening ? 'board.serial' : 'simulation.serial');
  const { view, held } = useGraph();
  const source = listening ? 'board' : 'simulation';
  const [draft, setDraft] = useState('');
  const list = useRef<HTMLPreElement>(null);
  const atEnd = useRef(true);

  // New lines stay in view unless the user has scrolled up.
  useLayoutEffect(() => {
    if (atEnd.current && list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [text, view]);

  return (
    <section className={view === 'graph' ? 'serial-panel with-graph' : 'serial-panel'} aria-label={title}>
      <header>
        <h2>{title}</h2>
        <Segmented
          label={t('graph.view')}
          value={view}
          choices={[
            { value: 'text', label: t('graph.asText') },
            { value: 'graph', label: t('graph.asGraph') },
          ]}
          onChange={(value) => useGraph.setState({ view: value, held: null })}
        />
        {view === 'text' && speed > 0 && <span>{speed}</span>}
        {(connected || listening) && (
          <Segmented
            label={t('board.source')}
            value={source}
            choices={[
              { value: 'simulation', label: t('board.fromSimulation') },
              { value: 'board', label: t('board.fromBoard') },
            ]}
            onChange={(value) => {
              useBoard.setState({ listening: value === 'board' });
              useGraph.setState({ held: null });
            }}
          />
        )}
        {view === 'graph' && (
          <IconButton
            kind="plain"
            label={t(held ? 'graph.resume' : 'graph.pause')}
            onClick={() => useGraph.setState({ held: held ? null : graphs[source].copy() })}
          >
            {held ? <PlayIcon size={18} /> : <PauseIcon size={18} />}
          </IconButton>
        )}
        <IconButton
          kind="plain"
          label={t('simulation.clear')}
          onClick={() => {
            clear();
            clearGraph(source);
          }}
        >
          <TrashIcon size={18} />
        </IconButton>
        <IconButton kind="plain" label={t('common.close')} onClick={() => openSerial(false)}>
          <CloseIcon size={18} />
        </IconButton>
      </header>
      {view === 'graph' ? (
        <GraphView source={source} empty={ready || !listening ? t('graph.empty') : empty} connected={ready} />
      ) : (
        <>
          <pre
            ref={list}
            tabIndex={0}
            onScroll={({ currentTarget: box }) => {
              atEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight < 24;
            }}
          >
            {text || <i>{empty}</i>}
          </pre>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (draft === '' || !ready) return;
              send(draft);
              setDraft('');
            }}
          >
            <input
              value={draft}
              maxLength={200}
              aria-label={t('simulation.write')}
              placeholder={t('simulation.write')}
              onChange={(event) => setDraft(event.target.value)}
            />
            <Button type="submit" disabled={draft === '' || !ready}>
              {t('simulation.send')}
            </Button>
          </form>
        </>
      )}
    </section>
  );
}

const SPEEDS = [300, 1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200];
/** The chip cannot reach every speed exactly; the number of the program is shown. */
const nearest = (speed: number) => SPEEDS.find((item) => Math.abs(item - speed) / item < 0.04) ?? speed;
