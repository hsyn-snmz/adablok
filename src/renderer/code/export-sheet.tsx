import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GeneratedCode } from '@blocks/generator/program';
import { boardOf } from '@shared/circuit/board';
import type { CompileProblem, ExportMode } from '@shared/compile-types';
import { useCode } from '../stores/code';
import { showMessage } from '../stores/message';
import { useNav } from '../stores/nav';
import { useProject } from '../stores/project';
import { Button } from '../ui/controls';
import { ProblemSheet } from '../ui/problem-sheet';
import { Sheet } from '../ui/sheet';
import { blockOfError, markBlock } from './code-problems';

export function ExportSheet({ code, onClose }: { code: GeneratedCode | null; onClose: () => void }) {
  const { t } = useTranslation();
  const [working, setWorking] = useState(false);
  const [taken, setTaken] = useState<string | null>(null);
  const [problem, setProblem] = useState<CompileProblem | null>(null);

  const save = async (mode: ExportMode) => {
    const { project } = useProject.getState();
    if (!code || !project) return;
    setWorking(true);
    const board = t(`parts.${boardOf(project)!.type}.name`);
    const result = await window.api.tools.exportSketch({
      name: project.name,
      code: code.text,
      board: boardOf(project)!.type,
      mode,
      texts: {
        readmeName: t('code.readmeName'),
        readme: t('code.readme', { board }),
        readmeWithLibraries: t('code.readmeWithLibraries', { board }),
      },
    });
    setWorking(false);
    if ('state' in result) {
      if (result.state === 'exists') return setTaken(result.name);
      if (result.state === 'saved') showMessage(t('code.exported', { name: result.name }));
      return onClose();
    }
    if (result.problem === 'cancelled') return onClose();
    const mistake = blockOfError(result, code.lines);
    if (!mistake) return setProblem(result);
    markBlock(mistake.block, t('code.codeProblem', { message: mistake.message }));
    // From the circuit, the marked block is in the other section.
    if (!useCode.getState().editor) useNav.getState().openSection('code');
    onClose();
  };

  if (problem) return <ProblemSheet problem={problem} onClose={onClose} />;
  if (taken !== null) {
    return (
      <Sheet
        title={t('code.exportExists', { name: taken })}
        onClose={onClose}
        actions={
          <>
            <Button onClick={onClose}>{t('common.cancel')}</Button>
            <Button disabled={working} onClick={() => void save('replace')}>
              {t('code.exportReplace')}
            </Button>
            <Button tone="blue" disabled={working} onClick={() => void save('rename')}>
              {t('code.exportRename')}
            </Button>
          </>
        }
      >
        <p>{t('code.exportExistsText')}</p>
      </Sheet>
    );
  }
  return (
    <Sheet
      title={t('code.export')}
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button tone="blue" disabled={working} onClick={() => void save('ask')}>
            {t(working ? 'code.exportWorking' : 'code.exportChoose')}
          </Button>
        </>
      }
    >
      <div className="form">
        <p>{t('code.exportText')}</p>
        <p>{t('code.exportOneWay')}</p>
      </div>
    </Sheet>
  );
}
