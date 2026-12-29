import { setProgram } from './app-window';
import '@renderer/styles/ui.css';
import '@renderer/styles/circuit.css';
import '@renderer/styles/code.css';
import '@renderer/styles/simulation.css';
import '@renderer/styles/three.css';
import './lab.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GeneratedCode } from '@blocks/generator/program';
import { codeOf } from '@blocks/workspace';
import { highlight } from '@renderer/code/highlight';
import { setUpBlocks } from '@renderer/code/setup';
import { SimulationSection } from '@renderer/simulation/simulation-section';
import { useProject } from '@renderer/stores/project';
import { useSettings } from '@renderer/stores/settings';
import { pauseSimulation, resumeSimulation, startSimulation, useSimulation } from '@renderer/stores/simulation';
import type { CompileResult } from '@shared/compile-types';
import { newProject } from '@shared/circuit/new-project';
import type { Project } from '@shared/project-schema';
import i18next from 'i18next';
import { LAB, withWords, type SiteLanguage } from './programs';
import type { Texts } from './texts';

const projects = import.meta.glob<Partial<Project>>(
  [
    '../examples/piano.json',
    '../examples/joystick.json',
    '../examples/threeKnobs.json',
    '../examples/rainbow.json',
    '../examples/codeLock.json',
  ],
  { import: 'default' },
);
const programs = import.meta.glob<{ result: CompileResult }>('./programs/*.json', { import: 'default' });

setUpBlocks();
useSettings.setState(({ settings }) => ({ settings: { ...settings, sound: false } }));

/** Names every block, so that the running one is found in the program. */
export function named<T>(blocks: T): T {
  let count = 0;
  const walk = (value: unknown, isBlock: boolean): unknown => {
    if (Array.isArray(value)) return value.map((item) => walk(item, isBlock));
    if (typeof value !== 'object' || value === null) return value;
    const item = value as Record<string, unknown>;
    const next = Object.fromEntries(
      Object.entries(item).map(([key, inner]) => {
        if (key === 'inputs')
          return [
            key,
            Object.fromEntries(Object.entries(inner as object).map(([name, one]) => [name, walk(one, false)])),
          ];
        return [
          key,
          ['block', 'shadow', 'blocks'].includes(key) ? walk(inner, true) : key === 'next' ? walk(inner, false) : inner,
        ];
      }),
    );
    if (isBlock && typeof item['type'] === 'string') next['id'] = item['id'] ?? `b${count++}`;
    return next;
  };
  return walk(blocks, true) as T;
}

/** The program as C++; the line of the running block is lit. */
function Lines({ code, text }: { code: GeneratedCode; text: Texts['lab'] }) {
  const block = useSimulation((state) => state.block);
  const list = useRef<HTMLPreElement>(null);
  const lines = useMemo(() => code.text.split('\n'), [code]);
  const lit = block ? code.lines.findIndex((line) => line.block === block) : -1;
  useEffect(() => {
    const line = list.current?.children[lit] as HTMLElement | undefined;
    if (line) list.current!.scrollTo({ top: line.offsetTop - list.current!.clientHeight / 2, behavior: 'smooth' });
  }, [lit]);
  return (
    <div className="s-cpp">
      <h3>{text.line}</h3>
      <pre ref={list} tabIndex={0}>
        {lines.map((line, index) => (
          <code key={index} className={block && code.lines[index]?.block === block ? 'lit' : undefined}>
            {highlight(line)}
            {'\n'}
          </code>
        ))}
      </pre>
    </div>
  );
}

export default function Lab({ text, language }: { text: Texts['lab']; language: SiteLanguage }) {
  const [id, setId] = useState<(typeof LAB)[number]>('piano');
  const [shown, setShown] = useState<{ key: string; code: GeneratedCode } | null>(null);
  const place = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let gone = false;
    void (async () => {
      const [example, program] = await Promise.all([
        projects[`../examples/${id}.json`]!(),
        programs[`./programs/${id}.${language}.json`]!(),
      ]);
      if (gone) return;
      const words = withWords(example, (key) => i18next.t(`examples.words.${key}`));
      const project: Project = { ...newProject(id, 'uno'), ...words, blocks: named(words.blocks!) };
      setProgram(program.result);
      useProject.setState({ project });
      setShown({ key: `${id} ${language}`, code: codeOf(project) });
    })();
    return () => {
      gone = true;
    };
  }, [id, language]);

  // It starts by itself, and stands still while it is out of sight.
  useEffect(() => {
    if (!shown) return;
    void startSimulation();
    let rested = false;
    const watcher = new IntersectionObserver(([entry]) => {
      const { state, paused } = useSimulation.getState();
      if (state !== 'running') return;
      if (!entry!.isIntersecting && !paused) {
        rested = true;
        pauseSimulation();
      } else if (entry!.isIntersecting && rested) {
        rested = false;
        resumeSimulation();
      }
    });
    watcher.observe(place.current!);
    return () => watcher.disconnect();
  }, [shown]);

  return (
    <div ref={place} className="s-app">
      <div className="s-tabs" role="group">
        {LAB.map((name) => (
          <button key={name} type="button" aria-pressed={name === id} onClick={() => setId(name)}>
            {text.items[name]}
          </button>
        ))}
      </div>
      <p className="s-tip">{text.tips[id]}</p>
      {shown && (
        <>
          <SimulationSection key={shown.key} />
          <Lines code={shown.code} text={text} />
        </>
      )}
    </div>
  );
}
