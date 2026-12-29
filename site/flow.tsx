import { useEffect, useRef, useState } from 'react';
import type { SiteLanguage } from './programs';
import type { Texts } from './texts';

const pictures = import.meta.glob<string>('../pictures/steps/*/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});
const STEPS = ['circuit', 'code', 'simulation', 'upload'] as const;
const TIME = 5000;

/** The app itself: one project in its circuit, its code, its simulation and on the way to the board. */
export function Flow({ text, language }: { text: Texts['flow']; language: SiteLanguage }) {
  const place = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  /** It goes on by itself until the reader picks a step. */
  const [runs, setRuns] = useState(false);
  const picked = useRef(false);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const watcher = new IntersectionObserver(([entry]) => setRuns(entry!.isIntersecting && !picked.current), {
      threshold: 0.4,
    });
    watcher.observe(place.current!);
    return () => watcher.disconnect();
  }, []);
  useEffect(() => {
    if (!runs) return;
    const timer = setTimeout(() => setStep((step + 1) % STEPS.length), TIME);
    return () => clearTimeout(timer);
  }, [runs, step]);
  const pick = (index: number) => {
    picked.current = true;
    setRuns(false);
    setStep(index);
  };
  return (
    <section id="app" className="s-flow">
      <div className="s-head">
        <h2>{text.title}</h2>
        <p>{text.text}</p>
      </div>
      <div ref={place} className={runs ? 's-flow-place runs' : 's-flow-place'}>
        <ol>
          {STEPS.map((id, index) => (
            <li key={id}>
              <button type="button" className={id} aria-pressed={index === step} onClick={() => pick(index)}>
                <b>{index + 1}</b>
                <span>
                  <strong>{text.steps[id][0]}</strong>
                  {text.steps[id][1]}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="s-window">
          {STEPS.map((id, index) => (
            <img
              key={id}
              className={index === step ? 'shown' : undefined}
              src={pictures[`../pictures/steps/${language}/${id}.webp`]}
              alt={index === step ? `Adablok: ${text.steps[id][0]}` : ''}
              aria-hidden={index !== step}
              width="1600"
              height="922"
              loading="lazy"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
