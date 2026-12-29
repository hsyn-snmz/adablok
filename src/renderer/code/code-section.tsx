import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BlockEditor } from '@blocks/editor';
import { setEnvironment } from '@blocks/environment';
import { groupsFor, partMenus } from '@blocks/menu';
import { BLOCK_ICONS, GROUPS } from '@blocks/palette';
import type { GroupId } from '@blocks/types';
import { PinList } from '../side/pin-list';
import { SidePanel } from '../side/side-panel';
import { useCircuitUi } from '../stores/circuit';
import { useCode } from '../stores/code';
import { useProject } from '../stores/project';
import { useSettings } from '../stores/settings';
import { IssueChip } from '../checks/issue-chip';
import { ZoomBar } from '../circuit/zoom-bar';
import { SearchBox, Segmented } from '../ui/controls';
import { BlockHelp } from './block-help';
import { isFinished } from './code-problems';
import { CppPanel } from './cpp-panel';
import { ExportSheet } from './export-sheet';
import { FunctionSheet } from './function-sheet';
import { blockFontsReady } from './fonts';
import { VariableSheet } from './variable-sheet';

type Window =
  | { kind: 'variable'; name?: string }
  | { kind: 'function'; name?: string }
  | { kind: 'help'; type: string; part?: string }
  | { kind: 'export' }
  | null;

export function GroupIcon({ group, size = 36 }: { group: GroupId; size?: number }) {
  const look = GROUPS[group];
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" rx="11" fill={look.tile} />
      <path
        d={BLOCK_ICONS[look.icon]}
        transform="translate(6 6)"
        fill="none"
        stroke={look.mark}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CodeSection() {
  const { t, i18n } = useTranslation();
  const host = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const { editor, code, group, partMenu, search, zoom } = useCode();
  const sideOpen = useCircuitUi((state) => state.sideOpen);
  const { settings, update } = useSettings();
  const { blockView: view, cppPanelOpen } = settings;
  const project = useProject((state) => state.project)!;
  const { parts, wires } = project;
  // The code is wide, so the list of blocks closes itself after use while it is shown.
  const cppShown = sideOpen && cppPanelOpen;
  const [open, setOpen] = useState<Window>(null);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    void blockFontsReady().then(() => setFontsReady(true));
  }, []);

  useEffect(() => {
    if (!fontsReady) return;
    const start = useProject.getState().project!;
    setEnvironment({
      editFunction: (block) => setOpen({ kind: 'function', name: String(block.getFieldValue('NAME')) }),
    });
    const created = new BlockEditor(host.current!, start.blocks, start, {
      onChange: (blocks) => useProject.getState().patch({ blocks }),
      onCode: (code) => useCode.setState({ code }),
      onSelect: (selected) => {
        useCode.setState({ selected });
        useCode.getState().editor?.setRings(new Map());
      },
      onHistory: (canUndo, canRedo) => useCode.setState({ canUndo, canRedo }),
      onZoom: (scale) => useCode.setState({ zoom: scale }),
      onMenuClosed: () => useCode.setState({ group: null, search: '' }),
      newVariable: () => setOpen({ kind: 'variable' }),
      newFunction: () => setOpen({ kind: 'function' }),
      editVariable: (name) => setOpen({ kind: 'variable', name }),
      help: (type, part) => setOpen({ kind: 'help', type, part }),
    });
    useCode.setState({ editor: created, code: created.code, zoom: created.workspace.getScale(), selected: null });
    const { wanted } = useCode.getState();
    if (wanted) {
      created.reveal(wanted, false);
      created.setRings(new Map([[wanted, 'problem']]));
    }
    useCode.setState({ wanted: null });
    return () => {
      useCode.setState({ editor: null, canUndo: false, canRedo: false, selected: null, search: '' });
      created.dispose();
    };
  }, [fontsReady, i18n, i18n.language]);

  useEffect(() => editor?.setView(view), [editor, view]);
  useEffect(() => editor?.setCircuit({ parts, wires }), [editor, parts, wires]);
  useEffect(() => editor?.showMenu(group && { group, partMenu, search }), [editor, group, partMenu, search]);
  useEffect(() => editor?.setMenuCloses(cppShown), [editor, cppShown]);

  const types = useMemo(() => new Set(parts.map((part) => part.type)), [parts]);
  const kinds = group === 'parts' && !search.trim() ? partMenus(view, types) : [];
  const kind = kinds.includes(partMenu) ? partMenu : kinds[0];
  const menuOpen = group !== null;
  // The blocks begin under the search, however many rows its buttons need.
  useLayoutEffect(() => {
    if (!editor || !menuOpen || !head.current) return;
    const box = head.current;
    const tell = () => editor.setMenuHead(box.offsetHeight);
    tell();
    const observer = new ResizeObserver(tell);
    observer.observe(box);
    return () => observer.disconnect();
  }, [editor, menuOpen]);
  const showCpp = (cppOpen: boolean) => {
    void update({ cppPanelOpen: cppOpen });
    useCode.setState({ group: cppOpen ? null : 'pins', search: '' });
  };
  return (
    <div className="code-section">
      <nav className="block-groups" aria-label={t('code.groups')}>
        <Segmented
          label={t('code.views')}
          value={view}
          choices={[
            { value: 'basic', label: t('code.basic') },
            { value: 'all', label: t('code.all') },
          ]}
          onChange={(blockView) => {
            void update({ blockView });
            if (group && !groupsFor(blockView, types).includes(group)) useCode.setState({ group: 'pins' });
          }}
        />
        <div className={groupsFor(view, types).length > 9 ? 'group-list tight' : 'group-list'}>
          {groupsFor(view, types).map((id) => (
            <button
              key={id}
              type="button"
              data-group={id}
              aria-pressed={group === id && !search.trim()}
              onClick={() => useCode.setState({ group: group === id && cppShown && !search ? null : id, search: '' })}
            >
              <GroupIcon group={id} size={view === 'all' ? 28 : 34} />
              {t(`blockGroups.${id}`)}
            </button>
          ))}
        </div>
      </nav>
      <div className="block-area">
        <div className="menu-paper" />
        <div className="block-paper" />
        <div ref={host} className="block-host" aria-label={t('code.area')} />
        {menuOpen && (
          <div ref={head} className="menu-head">
            <SearchBox label={t('code.search')} value={search} onChange={(search) => useCode.setState({ search })} />
            {kinds.length > 1 && (
              <div className="menu-kinds" role="group" aria-label={t('circuit.partGroups')}>
                {kinds.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="part-group"
                    aria-pressed={kind === id}
                    onClick={() => useCode.setState({ partMenu: id })}
                  >
                    {t(id === 'circuit' ? 'code.inCircuit' : `partGroupsShort.${id}`)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <IssueChip />
        <ZoomBar zoom={zoom} onZoom={(scale) => editor?.zoomTo(scale)} onFit={() => editor?.fit()} />
      </div>
      <SidePanel
        tab={cppPanelOpen ? 'cpp' : 'pins'}
        onTab={(tab) => showCpp(tab === 'cpp')}
        pins={<PinList circuit={project} showsPath={false} />}
        cpp={<CppPanel code={code} onExport={() => isFinished(code) && setOpen({ kind: 'export' })} />}
      />
      {open?.kind === 'variable' && editor && (
        <VariableSheet editor={editor} name={open.name} onClose={() => setOpen(null)} />
      )}
      {open?.kind === 'function' && editor && (
        <FunctionSheet editor={editor} name={open.name} onClose={() => setOpen(null)} />
      )}
      {open?.kind === 'export' && <ExportSheet code={code} onClose={() => setOpen(null)} />}
      {open?.kind === 'help' && <BlockHelp type={open.type} part={open.part} onClose={() => setOpen(null)} />}
    </div>
  );
}
