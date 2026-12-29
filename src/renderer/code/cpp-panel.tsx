import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { GeneratedCode } from '@blocks/generator/program';
import { useCode } from '../stores/code';
import { showMessage } from '../stores/message';
import { Button } from '../ui/controls';
import { CopyIcon, FolderIcon } from '../ui/icons';
import { highlight } from './highlight';

/** Without the block area, in the circuit, the lines cannot lead to their blocks. */
export function CppPanel({ code, onExport }: { code: GeneratedCode | null; onExport: () => void }) {
  const { t } = useTranslation();
  const { selected, editor } = useCode();
  const list = useRef<HTMLDivElement>(null);
  const lines = code?.lines ?? [];

  /** Values have no line of their own; the line they are part of is shown. */
  const shown = useMemo(() => {
    const written = new Set(code?.lines.map((line) => line.block));
    let block = selected ? editor?.workspace.getBlockById(selected) : null;
    while (block && !written.has(block.id)) block = block.getParent();
    return block?.id;
  }, [selected, editor, code]);

  useEffect(() => {
    if (shown) list.current?.querySelector('.shown')?.scrollIntoView({ block: 'nearest' });
  }, [shown]);

  const copy = async () => {
    await navigator.clipboard.writeText(code?.text ?? '');
    showMessage(t('code.copied'));
  };
  return (
    <section className="cpp-panel" aria-label={t('code.cpp')}>
      <div ref={list} className="cpp-lines">
        {lines.map((line, index) => (
          <button
            key={index}
            type="button"
            tabIndex={-1}
            className={`${line.auto ? 'auto' : ''} ${line.block && line.block === shown ? 'shown' : ''}`}
            disabled={!editor || !line.block || line.auto}
            onClick={() => line.block && editor?.reveal(line.block)}
          >
            {highlight(line.text)}
          </button>
        ))}
      </div>
      <p className="cpp-note">
        <i />
        {t('code.autoNote')}
      </p>
      <footer>
        <Button onClick={() => void copy()}>
          <CopyIcon />
          {t('code.copy')}
        </Button>
        <Button onClick={onExport}>
          <FolderIcon />
          {t('code.export')}
        </Button>
      </footer>
    </section>
  );
}
