import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { block as b, program } from '@blocks/build';
import { JINGLES, SONGS, songOf, soundTime } from '@blocks/songs';
import { playNotes } from '../simulation/sound';
import { Button } from '../ui/controls';
import { PlayIcon, StopIcon } from '../ui/icons';
import { Blocks } from './lesson-page';
import { circuitOfLesson } from './lessons';

/** A melody opened up: all its notes, and the same program written note by note. */
export function SongNotes({ type }: { type: 'song' | 'jingle' }) {
  const { t } = useTranslation();
  const songs = type === 'song' ? SONGS : JINGLES;
  const [id, setId] = useState(songs[0]!.id);
  const [playing, setPlaying] = useState<number | null>(null);
  const stop = useRef<(() => void) | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const { notes, unit } = songOf(id);

  const quiet = () => {
    stop.current?.();
    stop.current = null;
    setPlaying(null);
  };
  useEffect(() => () => stop.current?.(), []);

  const lesson = useMemo(() => {
    const loop = notes.flatMap(([hertz, length], index) => [
      { ...b('tone_for', { PIN: '8', NOTE: String(hertz), TIME: soundTime(length * unit) }), id: `note${index}` },
      { ...b('delay', { TIME: length * unit, UNIT: 'ms' }), id: `wait${index}` },
    ]);
    const first = loop[0]!;
    return { blocks: program({ loop }), circuit: circuitOfLesson(type), alone: first, id: '', line: '' };
  }, [notes, unit, type]);

  // The program is longer than its window: it follows the note that is heard.
  useEffect(() => {
    const frame = box.current!;
    const inside = frame.scrollHeight - frame.clientHeight;
    if (playing !== null)
      frame.scrollTo({ top: (inside * playing) / Math.max(1, notes.length - 1), behavior: 'smooth' });
  }, [playing, notes]);

  const listen = () => {
    quiet();
    stop.current = playNotes(
      notes.map(([hertz, length]) => ({ hertz, sound: soundTime(length * unit), time: length * unit })),
      setPlaying,
    );
  };
  const heights = [...new Set(notes.map(([hertz]) => hertz))].sort((one, other) => one - other);

  return (
    <section className="song-notes" aria-label={t('library.lessons.notes.title')}>
      <h4>{t('library.lessons.notes.title')}</h4>
      <div className="song-choice" role="radiogroup" aria-label={t('library.lessons.notes.choose')}>
        {songs.map((song) => (
          <button
            key={song.id}
            type="button"
            role="radio"
            aria-checked={song.id === id}
            onClick={() => {
              quiet();
              setId(song.id);
            }}
          >
            {t(`blocks.options.${type}.${song.id}`)}
          </button>
        ))}
      </div>
      <div className="song-bar">
        <Button tone={playing === null ? 'blue' : 'white'} onClick={playing === null ? listen : quiet}>
          {playing === null ? <PlayIcon /> : <StopIcon />}
          {t(`library.lessons.notes.${playing === null ? 'listen' : 'stop'}`)}
        </Button>
        <p>{t('library.lessons.notes.count', { number: notes.length })}</p>
      </div>
      <ol className="song-strip">
        {notes.map(([hertz, length], index) => {
          const height = heights.length > 1 ? heights.indexOf(hertz) / (heights.length - 1) : 0;
          return (
            <li
              key={index}
              className={index === playing ? 'heard' : undefined}
              style={{
                paddingInline: `${6 + 5 * Math.min(length, 8)}px`,
                marginTop: `${Math.round(40 * (1 - height))}px`,
                background: `hsl(${Math.round(330 - 300 * height)} 70% 88%)`,
              }}
            >
              {t(`blocks.options.note.${hertz}`)}
            </li>
          );
        })}
      </ol>
      <p>{t('library.lessons.notes.same')}</p>
      <div ref={box} className="song-program" tabIndex={0} role="group" aria-label={t('code.area')}>
        <Blocks key={id} lesson={lesson} marked={playing === null ? '' : `note${playing}`} />
      </div>
    </section>
  );
}
