import i18next from 'i18next';
import '@renderer/styles/code.css';
import { useEffect, useRef, useState } from 'react';
import { environment, setEnvironment } from '@blocks/environment';
import { BlockViewer } from '@blocks/viewer';
import { blockFontsReady } from '@renderer/code/fonts';
import { partPicture } from '@renderer/code/part-picture';
import { circuitFacts } from '@shared/circuit/facts';
import type { Project } from '@shared/project-schema';
import example from '@examples/night.json';
import { LANGUAGES, loadLanguage } from './language';
import { withWords } from './programs';

/** A night light, drawn with the blocks of the app in the chosen language. */
export default function Tongues() {
  const [language, setLanguage] = useState(() => (i18next.language === 'tr' ? 'en' : 'tr'));
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let viewer: BlockViewer | null = null;
    let gone = false;
    void Promise.all([loadLanguage(language), blockFontsReady()]).then(() => {
      if (gone) return;
      const t = i18next.getFixedT(language);
      const project = withWords(example, (key) => t(`examples.words.${key}`)) as unknown as Project;
      const before = environment();
      setEnvironment({
        t: (key, params) => t(key, params ?? {}),
        language,
        partPicture: ({ id, type }) => {
          const part = project.parts.find((item) => item.id === id);
          return part ? partPicture(type, part.props) : null;
        },
      });
      try {
        viewer = new BlockViewer(host.current!, project.blocks, circuitFacts(project), true);
        host.current!.style.height = `${viewer.fitWidth()}px`;
      } finally {
        // The laboratory goes on in the language of the page.
        setEnvironment(before);
      }
    });
    return () => {
      gone = true;
      viewer?.dispose();
    };
  }, [language]);
  return (
    <>
      <div className="s-tabs" role="group">
        {LANGUAGES.map(({ code, name }) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={code === language}
            onClick={() => setLanguage(code)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="s-paper">
        <div ref={host} className="block-host s-program" lang={language} />
      </div>
    </>
  );
}
