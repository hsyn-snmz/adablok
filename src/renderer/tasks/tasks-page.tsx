import { useTranslation } from 'react-i18next';
import { PageHeader } from '../app/page-header';
import { TASK_DEFS as TASKS, type TaskId } from '@shared/tasks';
import { startTask, useTaskProgress } from '../stores/task';
import { Button, StepLine } from '../ui/controls';
import { CheckIcon, FlagIcon, PlayIcon } from '../ui/icons';
import { TaskArt } from './task-art';

const COLUMNS = 3;
/** The tasks lie on a wire that runs to the right, then to the left, and so on. */
const placeOf = (index: number) => {
  const row = Math.floor(index / COLUMNS);
  const place = index % COLUMNS;
  return { gridRow: row + 1, gridColumn: (row % 2 === 0 ? place : COLUMNS - 1 - place) + 1 };
};
const wayFrom = (index: number) => {
  if (index % COLUMNS === COLUMNS - 1) return 'down';
  return Math.floor(index / COLUMNS) % 2 === 0 ? 'right' : 'left';
};

export function TasksPage() {
  const { t } = useTranslation();
  const { isDone, isStarted, next, doneCount } = useTaskProgress();
  const start = (id: TaskId) => void startTask(id);
  const title = (id: TaskId) => `${TASKS.findIndex((task) => task.id === id) + 1}. ${t(`tasks.items.${id}.name`)}`;
  return (
    <div className="page">
      <PageHeader title={t('tasks.title')}>
        <span className="tasks-progress">
          <StepLine done={doneCount} total={TASKS.length} />
          {t(`tasks.done.${doneCount}`)}
        </span>
      </PageHeader>
      <main className="tasks-body">
        <section className="next-task">
          <div className="text">
            <span className="item-name">{t('tasks.next')}</span>
            <h2>{title(next.id)}</h2>
            <p>{t(`tasks.items.${next.id}.goal`)}</p>
            <div className="row">
              <Button tone="blue" onClick={() => start(next.id)}>
                <PlayIcon />
                {t(isStarted(next.id) ? 'tasks.continue' : 'tasks.start')}
              </Button>
              {t('tasks.steps', { count: next.steps.length })}
            </div>
          </div>
          <TaskArt id={next.id} tall />
        </section>
        <div className="task-grid">
          {TASKS.map((task, index) => {
            const state = isDone(task.id) ? 'done' : task.id === next.id ? 'now' : 'later';
            return (
              <div key={task.id} className={`task-stop ${state}`} style={placeOf(index)}>
                {/* The wire to the next task. */}
                <i className={`wire ${wayFrom(index)}`} />
                <button type="button" className="card task-card" onClick={() => start(task.id)}>
                  <TaskArt id={task.id} />
                  <div className="text">
                    <span className="item-name ellipsis">{title(task.id)}</span>
                    <span className="item-date ellipsis">{t(`tasks.items.${task.id}.learn`)}</span>
                  </div>
                </button>
                {state === 'done' ? (
                  <span className="lamp" role="img" aria-label={t('tasks.finished')}>
                    <CheckIcon size={20} />
                  </span>
                ) : (
                  <span className="lamp" aria-hidden="true" />
                )}
              </div>
            );
          })}
          <div
            className={doneCount === TASKS.length ? 'task-goal done' : 'task-goal'}
            style={placeOf(TASKS.length)}
            aria-hidden="true"
          >
            <FlagIcon size={44} />
          </div>
        </div>
      </main>
    </div>
  );
}
