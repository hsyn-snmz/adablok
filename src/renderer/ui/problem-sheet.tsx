import { useTranslation } from 'react-i18next';
import type { CompileProblem } from '@shared/compile-types';
import { showMessage } from '../stores/message';
import { Button } from './controls';
import { Sheet } from './sheet';

/** For problems the user cannot solve with the blocks. */
export function ProblemSheet({ problem, onClose }: { problem: CompileProblem; onClose: () => void }) {
  const { t } = useTranslation();
  const text = ['timeout', 'missing', 'tooLong', 'tooMuchMemory'].includes(problem.problem)
    ? problem.problem
    : 'failed';
  const copy = async () => {
    await navigator.clipboard.writeText(problem.detail);
    showMessage(t('problem.copied'));
  };
  return (
    <Sheet
      title={t('problem.title')}
      onClose={onClose}
      actions={
        <>
          {problem.detail && <Button onClick={() => void copy()}>{t('problem.copyDetails')}</Button>}
          <Button tone="blue" onClick={onClose}>
            {t('common.ok')}
          </Button>
        </>
      }
    >
      <p>{t(`problem.${text}`)}</p>
    </Sheet>
  );
}
