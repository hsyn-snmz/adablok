import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BlockViewer } from '@blocks/viewer';
import { circuitFacts } from '@shared/circuit/facts';
import { blockFontsReady } from '../code/fonts';
import { useChecks } from '../stores/checks';
import { useProject } from '../stores/project';
import { useSettings } from '../stores/settings';
import {
  closeSimulation,
  nextBlock,
  openSerial,
  pauseSimulation,
  prepareSimulation,
  resumeSimulation,
  setSlow,
  startSimulation,
  stopSimulation,
  useSimulation,
} from '../stores/simulation';
import { putVoltmeterAway, takeVoltmeter, useVoltmeter } from '../stores/voltmeter';
import { useThree } from '../stores/three';
import { ViewSwitch } from '../three/view-switch';
import { Button, IconButton } from '../ui/controls';
import {
  ClockIcon,
  MeterIcon,
  MuteIcon,
  NextIcon,
  NoteIcon,
  PauseIcon,
  PlayIcon,
  RestartIcon,
  StopIcon,
  TerminalIcon,
  WarningIcon,
} from '../ui/icons';
import { ProblemSheet } from '../ui/problem-sheet';
import { SerialPanel } from './serial-panel';
import { SimulationCanvas } from './simulation-canvas';
import { SimulationThree } from './simulation-three';

function Buttons() {
  const { t } = useTranslation();
  const state = useSimulation((simulation) => simulation.state);
  const slow = useSimulation((simulation) => simulation.slow);
  const paused = useSimulation((simulation) => simulation.paused);
  const measuring = useVoltmeter((voltmeter) => voltmeter.probes !== null);
  const { settings, update } = useSettings();
  const running = state === 'running';
  return (
    <div className="simulation-buttons">
      {running ? (
        <Button large tone="red" onClick={stopSimulation}>
          <StopIcon />
          {t('simulation.stop')}
        </Button>
      ) : (
        <Button
          large
          tone="green"
          className="start"
          disabled={state === 'preparing'}
          onClick={() => void startSimulation()}
        >
          {state === 'preparing' ? <i className="spinner" /> : <PlayIcon />}
          {t(state === 'preparing' ? 'simulation.preparing' : 'simulation.start')}
        </Button>
      )}
      {running && (
        <Button large tone={paused ? 'green' : 'white'} onClick={paused ? resumeSimulation : pauseSimulation}>
          {paused ? <PlayIcon /> : <PauseIcon />}
          {t(paused ? 'simulation.resume' : 'simulation.pause')}
        </Button>
      )}
      {paused ? (
        <Button large tone="blue" onClick={nextBlock}>
          <NextIcon />
          {t('simulation.next')}
        </Button>
      ) : (
        <>
          <Button large disabled={!running} onClick={() => void startSimulation()}>
            <RestartIcon />
            {t('simulation.restart')}
          </Button>
          <Button large aria-pressed={slow} onClick={() => setSlow(!slow)}>
            <ClockIcon />
            {t('simulation.slow')}
          </Button>
        </>
      )}
      <span className="divider" />
      <IconButton
        kind="plain"
        label={t(measuring ? 'voltmeter.away' : 'voltmeter.take')}
        aria-pressed={measuring}
        onClick={() => {
          if (measuring) return putVoltmeterAway();
          // The cables of the voltmeter are put on the drawing.
          useThree.setState({ on: false });
          takeVoltmeter(useProject.getState().project!);
        }}
      >
        <MeterIcon />
      </IconButton>
      <IconButton
        kind="plain"
        label={t(settings.sound ? 'simulation.soundOff' : 'simulation.soundOn')}
        onClick={() => void update({ sound: !settings.sound })}
      >
        {settings.sound ? <NoteIcon /> : <MuteIcon />}
      </IconButton>
    </div>
  );
}

function Program() {
  const { t } = useTranslation();
  const host = useRef<HTMLDivElement>(null);
  const [viewer, setViewer] = useState<BlockViewer | null>(null);
  const block = useSimulation((state) => state.block);
  const wrong = useSimulation((state) => state.wrong);
  useEffect(() => {
    let created: BlockViewer | null = null;
    let gone = false;
    void blockFontsReady().then(() => {
      if (gone) return;
      const project = useProject.getState().project!;
      created = new BlockViewer(host.current!, project.blocks, circuitFacts(project));
      setViewer(created);
    });
    return () => {
      gone = true;
      created?.dispose();
    };
  }, []);
  useEffect(() => viewer?.mark(wrong ?? block, wrong ? 'problem' : 'running'), [viewer, block, wrong]);
  return <div ref={host} className="block-host simulation-blocks" aria-label={t('code.area')} />;
}

function Variables() {
  const { t } = useTranslation();
  const variables = useSimulation((state) => state.variables);
  const changed = useSimulation((state) => state.changed);
  if (variables.length === 0) return <span />;
  return (
    <div className="watched">
      <h2>{t('simulation.variables')}</h2>
      <ul>
        {variables.map(({ name, value }) => (
          <li key={name}>
            {name}
            {/* A new value is a new element, so its colour flashes again. */}
            <output key={value} title={value} className={changed.has(name) ? 'changed' : undefined}>
              {value}
            </output>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SimulationSection() {
  const { t } = useTranslation();
  const project = useProject((state) => state.project)!;
  const issues = useChecks((state) => state.issues);
  const three = useThree((state) => state.on);
  const { state, serialOpen, serialNew, behind, shorted, paused, waiting, problem } = useSimulation();
  const running = state === 'running' && !paused;
  useEffect(() => {
    prepareSimulation();
    return closeSimulation;
  }, []);
  return (
    <div className="simulation-section">
      <div className={`simulation-stage${three ? ' three' : ''}${running ? ' running' : ''}`}>
        {three ? (
          <SimulationThree circuit={project} issues={issues} />
        ) : (
          <SimulationCanvas circuit={project} issues={issues} />
        )}
        <ViewSwitch />
        {paused && (
          <p className="simulation-notice paused" role="status">
            {waiting ? <ClockIcon /> : <PauseIcon />}
            {t(waiting ? 'simulation.waiting' : 'simulation.paused')}
          </p>
        )}
        {(shorted || (behind && !paused)) && (
          <p className={shorted ? 'simulation-notice stop' : 'simulation-notice'} role="status">
            <WarningIcon />
            {t(shorted ? 'simulation.shorted' : 'simulation.behind')}
          </p>
        )}
        <Buttons />
      </div>
      <div className="simulation-side">
        <div className="simulation-program">
          <div className="simulation-head">
            <Variables />
            <Button onClick={() => openSerial(!serialOpen)} aria-expanded={serialOpen}>
              <TerminalIcon />
              {t('simulation.serial')}
              {serialNew && <i className="new-dot" aria-label={t('simulation.serialNew')} />}
            </Button>
          </div>
          <Program />
        </div>
        {serialOpen && <SerialPanel />}
      </div>
      {problem && <ProblemSheet problem={problem} onClose={() => useSimulation.setState({ problem: null })} />}
    </div>
  );
}
