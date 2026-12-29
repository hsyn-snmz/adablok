import { useCallback, useEffect, useMemo, useState } from 'react';
import { codeOf } from '@blocks/workspace';
import { CppPanel } from '../code/cpp-panel';
import { isFinished } from '../code/code-problems';
import { ExportSheet } from '../code/export-sheet';
import { PinList } from '../side/pin-list';
import { SidePanel } from '../side/side-panel';
import { useCircuitUi } from '../stores/circuit';
import { useNav } from '../stores/nav';
import { useProject } from '../stores/project';
import { useThree } from '../stores/three';
import { ViewSwitch } from '../three/view-switch';
import { CircuitEditor } from './circuit-editor';
import { CircuitThree } from './circuit-three';
import { PartsPanel } from './parts-panel';

export function CircuitSection() {
  const project = useProject((state) => state.project)!;
  const { sideTab, sideOpen, incoming } = useCircuitUi();
  const three = useThree((state) => state.on);
  // The list asks the canvas to add a part, because only the canvas knows what is in view.
  const [adder, setAdder] = useState<{ add: (type: string) => void } | null>(null);
  /** Chosen while the circuit was shown in 3D; it is added as soon as the drawing is there. */
  const [waiting, setWaiting] = useState<string | null>(null);
  const showDrawing = useCallback(() => {
    setAdder(null);
    useThree.setState({ on: false });
  }, []);
  useEffect(() => {
    if (!waiting || !adder || three) return;
    adder.add(waiting);
    setWaiting(null);
  }, [waiting, adder, three]);
  // A circuit is only built in the drawing.
  useEffect(() => {
    if (three && incoming) showDrawing();
  }, [three, incoming, showDrawing]);
  const [exporting, setExporting] = useState(false);
  const { parts, wires, blocks } = project;
  const needsCode = (sideOpen && sideTab === 'cpp') || exporting;
  const code = useMemo(() => (needsCode ? codeOf({ parts, wires, blocks }) : null), [needsCode, parts, wires, blocks]);

  const startExport = () => {
    if (isFinished(code)) setExporting(true);
    else useNav.getState().openSection('code');
  };
  return (
    <div className="circuit-section">
      <PartsPanel
        onAdd={(type) => {
          if (!three) return adder?.add(type);
          showDrawing();
          setWaiting(type);
        }}
      />
      <div className="circuit-stage">
        {three ? <CircuitThree project={project} /> : <CircuitEditor project={project} onReady={setAdder} />}
        <ViewSwitch />
      </div>
      <SidePanel
        tab={sideTab}
        onTab={(tab) => useCircuitUi.setState({ sideTab: tab })}
        pins={<PinList circuit={project} showsPath />}
        cpp={<CppPanel code={code} onExport={startExport} />}
      />
      {exporting && <ExportSheet code={code} onClose={() => setExporting(false)} />}
    </div>
  );
}
