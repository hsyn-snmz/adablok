import { useTranslation } from 'react-i18next';
import { TASK_DEFS, taskOf } from '@shared/tasks';
import { closeTask, showPlace, startTask, useTask } from '../stores/task';
import { Button, IconButton } from '../ui/controls';
import { BulbIcon, CheckIcon, CloseIcon, FlagIcon } from '../ui/icons';
import { HintRing } from './hint-ring';

const PIECES = Array.from({ length: 28 }, (_, index) => index);

/** Falling paper for a moment. */
function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((index) => (
        <i
          key={index}
          style={{ left: `${(index * 37) % 100}%`, animationDelay: `${(index % 7) * 70}ms` }}
          className={`paper-${index % 5}`}
        />
      ))}
    </div>
  );
}

/** The step of the open task, at the same place in every section. */
export function TaskStrip() {
  const { t } = useTranslation();
  const { task: id, step, done, finished, hint } = useTask();
  const task = taskOf(id ?? undefined);
  if (!task) return null;
  const name = t(`tasks.items.${task.id}.name`);
  const close = (
    <IconButton kind="plain" label={t('tasks.close')} onClick={closeTask}>
      <CloseIcon />
    </IconButton>
  );
  if (finished) {
    const next = TASK_DEFS[TASK_DEFS.findIndex((item) => item.id === task.id) + 1];
    return (
      <section className="task-strip finished" aria-label={t('tasks.strip')}>
        <Confetti />
        <span className="flag">
          <CheckIcon />
        </span>
        <div className="words" role="status">
          <span>{next ? t('tasks.complete', { name }) : t('tasks.allDone')}</span>
          <strong>{t('tasks.tryNow', { text: t(`tasks.items.${task.id}.try`) })}</strong>
        </div>
        {next && <Button onClick={() => void startTask(next.id)}>{t('tasks.nextTask')}</Button>}
        {close}
      </section>
    );
  }
  const place = task.steps[step]!.show;
  return (
    <>
      <section className="task-strip" aria-label={t('tasks.strip')}>
        <span className="flag">
          <FlagIcon />
        </span>
        <div className="words" role="status">
          <span>{t('tasks.step', { name, step: step + 1, total: task.steps.length })}</span>
          <strong>{t(`tasks.items.${task.id}.steps.${step + 1}.do`)}</strong>
        </div>
        <span className="dots" aria-hidden="true">
          {task.steps.map((_, index) => (
            <i key={index} className={index === step ? 'now' : done[index] ? 'done' : ''} />
          ))}
        </span>
        <Button aria-expanded={hint} onClick={() => useTask.setState({ hint: !hint, ring: null })}>
          <BulbIcon />
          {t('tasks.hint')}
        </Button>
        {close}
        {hint && (
          <div className="hint-words" role="status">
            <p>{t(`tasks.items.${task.id}.steps.${step + 1}.hint`)}</p>
            <Button onClick={() => showPlace(place)}>{t('tasks.showPlace')}</Button>
          </div>
        )}
      </section>
      <HintRing />
    </>
  );
}
