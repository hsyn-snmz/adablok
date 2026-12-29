import { CircuitSection } from '../circuit/circuit-section';
import { CodeSection } from '../code/code-section';
import { SimulationSection } from '../simulation/simulation-section';
import { useNav } from '../stores/nav';
import { useProject } from '../stores/project';
import { UploadWindows } from '../upload/upload-window';
import { TaskStrip } from '../tasks/task-strip';
import { TopBar } from './top-bar';

export function ProjectPage() {
  const section = useNav((state) => state.section);
  const id = useProject((state) => state.project?.id);
  if (!id) return null;
  return (
    <div className={`project ${section}`}>
      <div className="frame">
        <TopBar />
        <TaskStrip />
        <main className="section-body">
          {section === 'circuit' && <CircuitSection key={id} />}
          {section === 'code' && <CodeSection key={id} />}
          {section === 'simulation' && <SimulationSection key={id} />}
        </main>
      </div>
      <UploadWindows />
    </div>
  );
}
