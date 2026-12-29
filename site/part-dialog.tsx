import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PART_BLOCKS } from '@blocks/definitions';
import '@renderer/styles/library.css';
import { HolesView, STRIPS } from '@renderer/library/holes-view';
import { PAGES } from '@renderer/library/pages';
import { SceneView, useSceneTime } from '@renderer/library/scene-view';
import { pageText, plain } from '@renderer/library/texts';
import type { Texts } from './texts';

/** The page of a part from the library of the app: its moving pictures and what they show. */
export default function PartDialog({
  type,
  text,
  onClose,
}: {
  type: string;
  text: Texts['parts'];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const page = PAGES.find((item) => item.id === type)!;
  const words = pageText(t, type);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const scene = page.scenes === 'holes' ? null : page.scenes[index]!;
  const count = words.scenes.length;
  const next = useCallback(() => setIndex((now) => (now + 1) % count), [count]);
  const time = useSceneTime(playing, index, scene?.time ?? 6, next);
  useEffect(() => dialog.current!.showModal(), []);
  const blocks = (PART_BLOCKS.get(type) ?? []).filter(({ group }) => group === 'parts');
  return (
    <dialog
      ref={dialog}
      className="s-dialog"
      aria-label={t(`parts.${type}.name`)}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className="s-sheet">
        <header>
          <h3>{t(`parts.${type}.name`)}</h3>
          <button type="button" className="s-round" onClick={() => dialog.current!.close()} aria-label={text.close}>
            ✕
          </button>
        </header>
        <div className="s-show">
          {scene ? (
            <SceneView page={page} scene={scene} time={time} />
          ) : (
            <HolesView view={page.view} strip={STRIPS[index]!} onPick={() => undefined} />
          )}
        </div>
        <div className="s-caption">
          <p>{words.scenes[index]}</p>
          <span>
            {words.scenes.map((_, number) => (
              <button
                key={number}
                type="button"
                className="s-dot"
                aria-label={text.scene.replace('{n}', String(number + 1))}
                aria-pressed={number === index}
                onClick={() => setIndex(number)}
              />
            ))}
            <button type="button" className="s-chip" onClick={() => setPlaying(!playing)}>
              {playing ? text.pause : text.play}
            </button>
          </span>
        </div>
        <p className="s-intro">{plain(words.intro)}</p>
        {blocks.length > 0 && (
          <p className="s-blocks">
            <b>{text.blocks}</b>
            {blocks.map(({ id }) => (
              <span key={id}>{t(`blocks.${id}.name`)}</span>
            ))}
          </p>
        )}
      </div>
    </dialog>
  );
}
