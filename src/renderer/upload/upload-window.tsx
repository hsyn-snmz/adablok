import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Issue } from '@shared/checks';
import { partBox } from '@shared/circuit/geometry';
import { issueText, showIssue } from '../checks/issues';
import { CircuitPicture } from '../circuit/circuit-picture';
import { fitBox, transformOf, unionBox } from '../circuit/viewport';
import { partPicture } from '../code/part-picture';
import {
  cancelUpload,
  closeUpload,
  installDriver,
  listenToBoard,
  upload,
  useBoard,
  type UploadWindow,
} from '../stores/board';
import { showMessage } from '../stores/message';
import { useProject } from '../stores/project';
import { Button } from '../ui/controls';
import { CheckIcon, RotateIcon, SearchIcon, TerminalIcon, UploadIcon, UsbIcon, WarningIcon } from '../ui/icons';
import { ProblemSheet } from '../ui/problem-sheet';
import { Sheet } from '../ui/sheet';

const PICTURE = { width: 196, height: 241 };

function Picture() {
  const project = useProject((state) => state.project)!;
  const view = fitBox(unionBox(project.parts.map(partBox)), PICTURE.width, PICTURE.height, 1, 8);
  return (
    <svg className="upload-picture" {...PICTURE} aria-hidden="true">
      <g transform={transformOf(view)}>
        <CircuitPicture circuit={project} />
      </g>
    </svg>
  );
}

function Working({ step, part }: Extract<UploadWindow, { type: 'working' }>) {
  const { t } = useTranslation();
  const sending = step === 'sending';
  const row = (index: number, state: 'done' | 'now' | 'later', text: string, more?: ReactNode) => (
    <li className={state} aria-current={state === 'now' ? 'step' : undefined}>
      <span className="step-mark">{state === 'done' ? <CheckIcon size={18} /> : index}</span>
      {text}
      {more}
    </li>
  );
  return (
    <Sheet
      title={t('upload.title')}
      width={620}
      // Stopping in the middle would leave half a program in the board.
      onClose={() => !sending && cancelUpload()}
      actions={
        <Button disabled={sending} onClick={cancelUpload}>
          {t('common.cancel')}
        </Button>
      }
    >
      <div className="upload-body">
        <div>
          <ol className="upload-steps">
            {row(1, sending ? 'done' : 'now', t('upload.preparing'), !sending && <i className="spinner" />)}
            {row(
              2,
              sending ? 'now' : 'later',
              t('upload.sending'),
              sending && <progress value={part} aria-label={t('upload.sending')} />,
            )}
            {row(3, 'later', t('upload.finished'))}
          </ol>
          <p>
            <b>{t('upload.same')}</b>
            <br />
            {t('upload.checkWires')}
          </p>
        </div>
        <Picture />
      </div>
    </Sheet>
  );
}

/** The steps to try when the board does not appear or does not answer. */
function Advice({ steps }: { steps: string[] }) {
  const { t } = useTranslation();
  const installing = useBoard((state) => state.installing);
  return (
    <ol className="upload-steps advice">
      {steps.map((key, index) => (
        <li key={key}>
          <span className="step-mark">{index + 1}</span>
          <span>{t(`upload.${key}`)}</span>
          {key === 'driver' && (
            <Button disabled={installing} onClick={() => void installDriver()}>
              <UsbIcon size={18} />
              {t(installing ? 'driver.working' : 'driver.install')}
            </Button>
          )}
        </li>
      ))}
    </ol>
  );
}

function IssueCard({ issue, onShow }: { issue: Issue; onShow?: () => void }) {
  const { t } = useTranslation();
  const parts = useProject((state) => state.project)!.parts;
  const part = parts.find((item) => issue.circuit?.includes(item.id));
  const [, title, rest] = /^(.+?[.!?])(?:\s+(.*))?$/s.exec(issueText(t, issue)) ?? [];
  const inside = (
    <>
      {part ? <img src={partPicture(part.type, part.props)} alt="" /> : <WarningIcon size={34} />}
      <span>
        <b>{title ?? issueText(t, issue)}</b>
        {rest && <span>{rest}</span>}
      </span>
    </>
  );
  return onShow ? (
    <button type="button" className="warning-card" onClick={onShow}>
      {inside}
    </button>
  ) : (
    <div className="warning-card">{inside}</div>
  );
}

function Contents({ content }: { content: UploadWindow }) {
  const { t } = useTranslation();
  const boards = useBoard((state) => state.boards);
  const close = <Button onClick={closeUpload}>{t('common.close')}</Button>;
  const retry = (
    <Button tone="blue" onClick={() => void upload({ accepted: true })}>
      <RotateIcon />
      {t('upload.again')}
    </Button>
  );
  const reveal = (issue: Issue) => {
    closeUpload();
    showIssue(issue);
  };

  switch (content.type) {
    case 'working':
      return <Working {...content} />;
    case 'noBoard':
      return (
        <Sheet
          title={t('upload.noBoard')}
          onClose={closeUpload}
          actions={
            <>
              {close}
              <Button tone="blue" onClick={() => void upload()}>
                <RotateIcon />
                {t('upload.again')}
              </Button>
            </>
          }
        >
          <Advice steps={['cable', 'otherSocket', 'driver']} />
        </Sheet>
      );
    case 'blocked':
      return (
        <Sheet
          title={t(['short', 'batteryShort'].includes(content.issues[0]!.key) ? 'upload.short' : 'upload.blocked')}
          onClose={closeUpload}
          actions={
            <>
              {close}
              <Button tone="red" onClick={() => reveal(content.issues[0]!)}>
                <SearchIcon />
                {t('upload.show')}
              </Button>
            </>
          }
        >
          <p>
            {issueText(t, content.issues[0]!)} {t('upload.fixFirst')}
          </p>
        </Sheet>
      );
    case 'warning':
      return (
        <Sheet
          title={t('upload.warnings', { count: content.issues.length })}
          onClose={closeUpload}
          actions={
            <>
              <Button onClick={() => reveal(content.issues[0]!)}>
                <SearchIcon />
                {t('upload.show')}
              </Button>
              <Button tone="yellow" onClick={() => void upload({ accepted: true })}>
                <UploadIcon />
                {t('upload.anyway')}
              </Button>
            </>
          }
        >
          <div className="warning-cards">
            {content.issues.map((issue, index) => (
              <IssueCard
                key={index}
                issue={issue}
                {...(content.issues.length > 1 ? { onShow: () => reveal(issue) } : {})}
              />
            ))}
          </div>
        </Sheet>
      );
    case 'choose':
      return (
        <Sheet title={t('upload.choose')} onClose={closeUpload} actions={close}>
          <div className="board-list">
            {boards.map(({ port, kind }) => (
              <Button key={port} large onClick={() => void upload({ accepted: true, port })}>
                <UsbIcon />
                {t(`upload.${kind}`, { port })}
              </Button>
            ))}
          </div>
        </Sheet>
      );
    case 'done':
      return (
        <Sheet
          title={t('upload.doneTitle')}
          onClose={closeUpload}
          actions={
            <>
              {content.writesSerial && (
                <Button onClick={listenToBoard}>
                  <TerminalIcon />
                  {t('upload.listen')}
                </Button>
              )}
              <Button tone="green" onClick={closeUpload}>
                {t('common.ok')}
              </Button>
            </>
          }
        >
          <div className="upload-done">
            <span className="big-check">
              {Array.from({ length: 10 }, (_, index) => (
                <i key={index} style={{ rotate: `${index * 36}deg`, animationDelay: `${index * 60}ms` }} />
              ))}
              <CheckIcon size={44} />
            </span>
            <p>{t('upload.done')}</p>
          </div>
        </Sheet>
      );
    case 'problem': {
      const { problem, detail } = content.problem;
      if (problem === 'gone')
        return (
          <Sheet
            title={t('upload.noBoard')}
            onClose={closeUpload}
            actions={
              <>
                {close}
                {retry}
              </>
            }
          >
            <Advice steps={['cable', 'otherSocket', 'driver']} />
          </Sheet>
        );
      const copy = async () => {
        await navigator.clipboard.writeText(detail);
        showMessage(t('problem.copied'));
      };
      return (
        <Sheet
          title={t(`upload.${problem}Title`)}
          onClose={closeUpload}
          actions={
            <>
              {detail && <Button onClick={() => void copy()}>{t('problem.copyDetails')}</Button>}
              {close}
              {problem !== 'missing' && retry}
            </>
          }
        >
          {problem === 'silent' ? (
            <Advice steps={['whichBoard', 'pins', 'cable', 'otherSocket']} />
          ) : (
            <p>{t(`upload.${problem}Text`)}</p>
          )}
        </Sheet>
      );
    }
    case 'compiler':
      return <ProblemSheet problem={content.problem} onClose={closeUpload} />;
  }
}

/** Everything between "Upload" and the running board. */
export function UploadWindows() {
  const content = useBoard((state) => state.window);
  return content && <Contents key={content.type} content={content} />;
}
