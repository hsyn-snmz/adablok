import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { upload, useBoard } from '../stores/board';
import { useCode } from '../stores/code';
import { openLibrary, useNav, type Section } from '../stores/nav';
import { goHome, switchSection, useProject } from '../stores/project';
import { Button, IconButton } from '../ui/controls';
import {
  BookIcon,
  CheckIcon,
  CircuitIcon,
  ClockIcon,
  CodeIcon,
  HomeIcon,
  PlayIcon,
  RedoIcon,
  UndoIcon,
  UploadIcon,
  WarningIcon,
} from '../ui/icons';
import { ProjectMenu } from './project-menu';
import { WindowButtons } from './window-buttons';

const SECTIONS: { id: Section; Icon: typeof CircuitIcon }[] = [
  { id: 'circuit', Icon: CircuitIcon },
  { id: 'code', Icon: CodeIcon },
  { id: 'simulation', Icon: PlayIcon },
];

function ProjectName() {
  const { t } = useTranslation();
  const name = useProject((state) => state.project?.name ?? '');
  const patch = useProject((state) => state.patch);
  const [draft, setDraft] = useState<string | null>(null);
  if (draft === null) {
    return (
      <button
        type="button"
        className="project-name ellipsis"
        title={t('project.rename')}
        onClick={() => setDraft(name)}
      >
        {name}
      </button>
    );
  }
  const finish = () => {
    const next = draft.trim();
    if (next !== '' && next !== name) patch({ name: next });
    setDraft(null);
  };
  return (
    <input
      className="project-name-input"
      aria-label={t('project.name')}
      value={draft}
      maxLength={80}
      autoFocus
      onFocus={(event) => event.target.select()}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={finish}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === 'Enter') finish();
        if (event.key === 'Escape') setDraft(null);
      }}
    />
  );
}

function SaveState() {
  const { t } = useTranslation();
  const state = useProject((project) => project.saveState);
  const Icon = { saved: CheckIcon, saving: ClockIcon, failed: WarningIcon }[state];
  return (
    <span className={`save-state ${state}`} role="status">
      <Icon size={13} />
      {t(`project.${state}`)}
    </span>
  );
}

function UndoRedo() {
  const { t } = useTranslation();
  const section = useNav((state) => state.section);
  const { past, future, undo, redo } = useProject();
  const { editor, canUndo, canRedo } = useCode();
  // Each section undoes its own steps; the simulation has none.
  const steps = {
    circuit: { back: past.length > 0, forward: future.length > 0, undo, redo },
    code: { back: canUndo, forward: canRedo, undo: () => editor?.undo(), redo: () => editor?.redo() },
    simulation: { back: false, forward: false, undo, redo },
  }[section];
  return (
    <span className="undo-redo">
      <button
        type="button"
        aria-label={t('common.undo')}
        title={t('common.undo')}
        disabled={!steps.back}
        onClick={steps.undo}
      >
        <UndoIcon />
      </button>
      <button
        type="button"
        aria-label={t('common.redo')}
        title={t('common.redo')}
        disabled={!steps.forward}
        onClick={steps.redo}
      >
        <RedoIcon />
      </button>
    </span>
  );
}

export function TopBar() {
  const { t } = useTranslation();
  const connected = useBoard((state) => state.boards.length > 0);
  const section = useNav((state) => state.section);
  return (
    <header className="top-bar drag">
      <div className="left">
        <IconButton label={t('nav.home')} onClick={() => void goHome()}>
          <HomeIcon />
        </IconButton>
        <div className="project-title">
          <ProjectName />
          <SaveState />
        </div>
        <ProjectMenu />
        <UndoRedo />
      </div>
      <div className="sections" role="tablist" aria-label={t('nav.sections')}>
        {SECTIONS.map(({ id, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            className={id}
            aria-selected={section === id}
            onClick={() => switchSection(id)}
          >
            <Icon />
            {t(`section.${id}`)}
          </button>
        ))}
      </div>
      <div className="right">
        <IconButton label={t('library.title')} onClick={() => openLibrary()}>
          <BookIcon />
        </IconButton>
        <div className="board-group">
          <span className={connected ? 'board-state connected' : 'board-state'} role="status">
            <i />
            {t(connected ? 'board.connected' : 'board.none')}
          </span>
          <Button tone="blue" onClick={() => void upload()}>
            <UploadIcon />
            {t('board.upload')}
          </Button>
        </div>
        <WindowButtons />
      </div>
    </header>
  );
}
