import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { buildNetlist } from '@shared/circuit/netlist';
import type { Project } from '@shared/project-schema';
import { IssueChip } from '../checks/issue-chip';
import { useCircuitUi } from '../stores/circuit';
import { useThree } from '../stores/three';
import { ThreeView } from '../three/lazy-view';
import { PencilIcon } from '../ui/icons';
import { useEdges } from './panels';
import { usePointedOut } from './pointed-out';

/** The finished circuit to look at; it is built in the drawing. */
export function CircuitThree({ project }: { project: Project }) {
  const { t } = useTranslation();
  /** Clicks on the circuit: somebody may be trying to change it. */
  const [calls, setCalls] = useState(0);
  // The panels do not move the camera; it only starts beside them.
  const edges = useEdges();
  const margin = useMemo(() => ({ top: 68, bottom: 70, left: edges.left, right: edges.right }), [edges]);
  const netlist = useMemo(() => buildNetlist(project), [project]);
  const { glowWires, framed } = usePointedOut(project, netlist);
  const selection = useCircuitUi((state) => state.selection);
  const shown = useMemo(
    () => (selection?.kind === 'part' ? new Set([...framed, selection.id]) : framed),
    [framed, selection],
  );
  return (
    <div className="canvas three">
      <ThreeView
        circuit={project}
        glow={glowWires}
        framed={shown}
        margin={margin}
        onEmpty={() => setCalls(calls + 1)}
      />
      <button
        key={calls}
        type="button"
        className={calls > 0 ? 'edit-note called' : 'edit-note'}
        onClick={() => useThree.setState({ on: false })}
      >
        <PencilIcon />
        {t('three.edit')}
      </button>
      <IssueChip />
    </div>
  );
}
