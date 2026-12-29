import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { environment, setEnvironment } from '@blocks/environment';
import { BlockViewer } from '@blocks/viewer';
import { circuitFacts } from '@shared/circuit/facts';
import { EXAMPLES, translated } from '../home/examples';
import { partPicture } from '../code/part-picture';
import { blockFontsReady } from '../code/fonts';

/** The blocks of a ready project. */
export function ExampleProgram({ example }: { example: string }) {
  const { t, i18n } = useTranslation();
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let viewer: BlockViewer | null = null;
    let gone = false;
    // The open project keeps its own circuit and pictures in the blocks.
    const { facts, partPicture: pictures } = environment();
    void blockFontsReady().then(() => {
      if (gone) return;
      const project = translated(EXAMPLES.find((item) => item.id === example)!.project, t);
      setEnvironment({
        partPicture: ({ id, type }) => {
          const part = project.parts.find((item) => item.id === id);
          return part ? partPicture(type, part.props) : null;
        },
      });
      viewer = new BlockViewer(host.current!, project.blocks, circuitFacts(project), true);
      host.current!.style.height = `${viewer.fitWidth()}px`;
    });
    return () => {
      gone = true;
      viewer?.dispose();
      setEnvironment({ facts, partPicture: pictures });
    };
  }, [example, t, i18n.language]);
  return <div ref={host} className="block-host simulation-blocks example-program" aria-label={t('code.area')} />;
}
