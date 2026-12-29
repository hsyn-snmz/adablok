import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { circuitFacts } from '@shared/circuit/facts';
import { definition } from '@blocks/definitions';
import { generate } from '@blocks/generator/program';
import { hiddenWorkspace } from '@blocks/workspace';
import { INNER_BLOCKS } from '../library/lessons';
import { openLesson } from '../library/lesson-page';
import { pageOfBlock } from '../library/pages';
import { pageText } from '../library/texts';
import { openLibrary } from '../stores/nav';
import { Button } from '../ui/controls';
import { BookIcon } from '../ui/icons';
import { Sheet } from '../ui/sheet';
import { highlight } from './highlight';

/** C++ of the block as it comes out of the menu. */
function exampleOf(type: string): string[] {
  const def = definition(type)!;
  if (def.shape === 'section') return [`void ${type}() {`, '}'].filter(() => type !== 'globals');
  const isValue = def.shape === 'value';
  const place = def.shape === 'global' ? 'globals' : 'loop';
  const pins = { shadow: { type: 'pin', fields: { PIN: '9' } } };
  const inputs = Object.fromEntries(
    Object.entries(def.args ?? {})
      .filter(([, arg]) => arg.kind === 'value' && arg.shadow?.type === 'pin')
      .map(([name], index) => {
        const arg = def.args![name]!;
        const use = arg.kind === 'value' ? arg.shadow?.extraState?.['use'] : undefined;
        const pin = use === 'analog' ? 'A0' : use === 'interrupt' ? '2' : String(9 + index);
        return [name, { shadow: { ...pins.shadow, fields: { PIN: pin } } }];
      }),
  );
  const block = { type, inputs };
  const line = isValue ? { type: 'serial_print', inputs: { VALUE: { block } } } : block;
  const workspace = hiddenWorkspace({
    blocks: { languageVersion: 0, blocks: [{ type: place, inputs: { DO: { block: line } } }] },
  });
  try {
    const { lines } = generate(workspace, circuitFacts({ parts: [], wires: [] }));
    const own = lines.filter((item) => !item.auto && item.block && item.block !== place && item.text !== '');
    const inside = own.filter((item) => !/^void loop|^}$/.test(item.text) || place === 'globals');
    return inside.map((item) => {
      const text = place === 'loop' ? item.text.replace(/^ {2}/, '') : item.text;
      return isValue ? text.replace(/^Serial\.print\((.*)\);$/, '$1') : text;
    });
  } finally {
    workspace.dispose();
  }
}

export function BlockHelp({ type, part, onClose }: { type: string; part?: string; onClose: () => void }) {
  const { t } = useTranslation();
  const page = pageOfBlock(type, part);
  const example = useMemo(() => exampleOf(type), [type]);
  return (
    <Sheet
      title={t(`blocks.${type}.name`)}
      onClose={onClose}
      actions={
        <>
          {definition(type) && !INNER_BLOCKS.has(type) && (
            <Button
              onClick={() => {
                onClose();
                openLesson(type);
              }}
            >
              <BookIcon />
              {t('library.lessons.open')}
            </Button>
          )}
          {page && (
            <Button
              onClick={() => {
                onClose();
                openLibrary(page);
              }}
            >
              <BookIcon />
              {t('library.readPage', { page: pageText(t, page).title })}
            </Button>
          )}
          <Button tone="blue" onClick={onClose}>
            {t('common.ok')}
          </Button>
        </>
      }
    >
      <div className="block-help">
        <p>{t(`blocks.${type}.help`)}</p>
        {example.length > 0 && !example.join('').includes('?') && (
          <pre>
            {example.map((line, index) => (
              <div key={index}>{highlight(line)}</div>
            ))}
          </pre>
        )}
      </div>
    </Sheet>
  );
}
