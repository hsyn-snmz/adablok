import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from 'react';
import { useTranslation } from 'react-i18next';
import type { Box } from '@parts/types';
import { PartArtView } from '@parts/art-registry';
import { WireArt, wirePath } from '@parts/common/wire';
import { defaultProps, partDef, pinDef } from '@parts/registry';
import { isBoard } from '@shared/circuit/board';
import { HOLES } from '@shared/circuit/breadboard';
import {
  addPart,
  addWire,
  createPart,
  dropPart,
  movePart,
  placeNear,
  removePart,
  removeWire,
  tidyBoard,
} from '@shared/circuit/edit';
import { endPosition, findSeat, partBox, pinPosition, rotate, type Point, type Seat } from '@shared/circuit/geometry';
import { buildNetlist } from '@shared/circuit/netlist';
import { newId, newPart } from '@shared/circuit/new-project';
import { allWirePoints, layWires, wirePoints } from '@shared/circuit/routes';
import type { PartInstance, Project, WireEnd } from '@shared/project-schema';
import { useCircuitUi } from '../stores/circuit';
import { showMessage } from '../stores/message';
import { useNav } from '../stores/nav';
import { useProject } from '../stores/project';
import { HelpIcon } from '../ui/icons';
import { Menu } from '../ui/menu';
import { CircuitPicture } from './circuit-picture';
import { hitEnd, pinColumn, takesEnd, type Drawing, type EndHit } from './hit-test';
import { endName, partName } from './names';
import { PartHelp } from './part-help';
import { PartMenu, rotateSelected } from './part-menu';
import { PinChips } from './pin-chips';
import {
  fitAround,
  fitBox,
  scaleOf,
  textScale,
  thingsOf,
  toCircuit,
  toScreen,
  transformOf,
  unionBox,
  zoomAt,
  type Viewport,
} from './viewport';
import { IssueChip } from '../checks/issue-chip';
import { usePointedOut } from './pointed-out';
import { useEdges } from './panels';
import { ZoomBar } from './zoom-bar';

type Gesture =
  | { kind: 'pan'; start: Point; view: Viewport; moved: boolean }
  | { kind: 'move'; id: string; start: Point; screen: Point; dx: number; dy: number; moved: boolean }
  /** `sticky`: the wire was started with a click and follows the pointer until the next click. */
  | { kind: 'wire'; from: WireEnd; screen: Point; sticky: boolean };

const views = new Map<string, Viewport>();
const DRAG_START = 4;

const moveRight = (view: Viewport, x: number): Viewport => ({ ...view, x: view.x + x });

function drawingAt(target: Element): Drawing | null {
  for (const kind of ['wire', 'part'] as const) {
    const id = target.closest(`[data-${kind}]`)?.getAttribute(`data-${kind}`);
    if (id) return { kind, id };
  }
  return null;
}

/** Where the view switch, the note about problems and the zoom buttons lie on the circuit. */
function buttonsOn(width: number, height: number): Box[] {
  const size = textScale();
  return [
    // The buttons that open the closed panels.
    { x: -62, y: 0, width: 62, height: 62 },
    { x: width, y: 0, width: 62, height: 62 },
    { x: width - 182 * size, y: 0, width: 182 * size, height: 68 * size },
    { x: 0, y: height - 66 * size, width: 210 * size, height: 66 * size },
    { x: width - 186 * size, y: height - 66 * size, width: 186 * size, height: 66 * size },
  ];
}

export function CircuitEditor({
  project,
  onReady,
}: {
  project: Project;
  onReady: (canvas: { add: (type: string) => void }) => void;
}) {
  const { t } = useTranslation();
  const change = useProject((state) => state.changeCircuit);
  const { selection, select, incoming } = useCircuitUi();
  const svg = useRef<SVGSVGElement>(null);
  const [area, setArea] = useState({ width: 0, height: 0 });
  const edges = useEdges();
  const [view, setView] = useState<Viewport | null>(() => views.get(project.id) ?? null);
  const [gesture, setGesture] = useState<Gesture | null>(null);
  const [pointer, setPointer] = useState<Point | null>(null);
  const [over, setOver] = useState<Drawing | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; type: string } | null>(null);
  const [help, setHelp] = useState<string | null>(null);

  const fit = useCallback(
    (size: { width: number; height: number }) =>
      moveRight(
        fitAround(
          thingsOf(project.parts.map(partBox), allWirePoints(project).values()),
          size.width - edges.left - edges.right,
          size.height,
          buttonsOn(size.width - edges.left - edges.right, size.height),
          // Large windows show the circuit larger.
          Math.min(1.7, Math.max(1, size.height / 900)),
        ),
        edges.left,
      ),
    [project, edges],
  );
  useLayoutEffect(() => {
    const element = svg.current!;
    const measure = () => setArea({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const shownView = useMemo(() => view ?? (area.width > 0 ? fit(area) : { x: 0, y: 0, zoom: 1 }), [view, area, fit]);
  const changeView = useCallback(
    (next: Viewport) => {
      views.set(project.id, next);
      setView(next);
    },
    [project.id],
  );

  // The first look at a project decides the size; later changes must not move the picture.
  useEffect(() => {
    if (!view && area.width > 0) changeView(fit(area));
  }, [view, area, fit, changeView]);

  const local = (event: { clientX: number; clientY: number }): Point => {
    const box = svg.current!.getBoundingClientRect();
    return { x: event.clientX - box.x, y: event.clientY - box.y };
  };

  // --- What is on the screen right now -------------------------------------------------------------
  const moving = gesture?.kind === 'move' && gesture.moved ? gesture : null;
  const circuit = useMemo(
    () => (moving ? { ...project, ...movePart(project, moving.id, moving.dx, moving.dy) } : project),
    [project, moving],
  );
  const held = useMemo((): PartInstance | null => {
    if (moving) return circuit.parts.find((part) => part.id === moving.id) ?? null;
    if (!incoming || !svg.current) return null;
    const box = svg.current.getBoundingClientRect();
    const point = toCircuit(shownView, { x: incoming.x - box.x, y: incoming.y - box.y });
    const shape = partDef(incoming.type).box;
    return newPart(
      incoming.type,
      point.x - shape.x - shape.width / 2,
      point.y - shape.y - shape.height / 2,
      'incoming',
    );
  }, [moving, circuit, incoming, shownView]);
  const seat: Seat | undefined = useMemo(() => (held ? findSeat(circuit, held) : undefined), [circuit, held]);

  const settled = useMemo(() => layWires(project), [project]);
  // The wires keep their ways while a part is moved, so that they do not jump about; they are laid anew at the end.
  const { paths } = useMemo(() => (moving ? layWires(circuit, settled) : settled), [moving, circuit, settled]);
  const pull = gesture?.kind === 'wire' ? gesture : null;
  const hover: EndHit | null = useMemo(() => {
    if (!pointer || moving || gesture?.kind === 'pan' || incoming) return null;
    const hit = hitEnd(circuit, toCircuit(shownView, pointer), pull ? 18 : 10, pull?.from);
    // A click there selects the wire.
    return hit && !pull && !takesEnd(circuit, hit, over) ? null : hit;
  }, [pointer, over, moving, gesture, incoming, circuit, shownView, pull]);

  const netlist = useMemo(() => buildNetlist(circuit), [circuit]);
  /** Places that are connected to the end under the pointer, or to the pulled wire. */
  const joined = useMemo(() => {
    const ends = [pull?.from, hover?.under].filter((end) => end !== undefined);
    const places: Point[] = [];
    for (const net of new Set(ends.map((end) => netlist.netOf(end.part, end.pin)))) {
      for (const end of net.pins) places.push(endPosition(circuit, end)!);
    }
    for (const net of new Set(ends.map((end) => netlist.netOf(end.part, end.pin)))) {
      for (const board of circuit.parts) {
        if (board.type !== 'breadboard') continue;
        const strips = new Set(net.strips.filter((strip) => strip.board === board.id).map((strip) => strip.strip));
        for (const end of ends) {
          if (end.part === board.id) strips.add(HOLES.find((hole) => hole.id === end.pin)!.strip);
        }
        for (const hole of HOLES) if (strips.has(hole.strip)) places.push(pinPosition(board, hole.id));
      }
    }
    // A leg stands in a hole of the same net. React leaves circles behind when two have the same key.
    return [...new Map(places.map((place) => [`${place.x},${place.y}`, place])).values()];
  }, [pull, hover, netlist, circuit]);

  const { glowWires, framed: framedIds } = usePointedOut(circuit, netlist);
  const framed = circuit.parts.filter((part) => framedIds.has(part.id));

  // --- Adding parts --------------------------------------------------------------------------------
  const add = useCallback(
    (type: string) => {
      const { project: now } = useProject.getState();
      if (!now) return;
      const free = area.width - edges.left - edges.right;
      const middle = toCircuit(shownView, { x: edges.left + free / 2, y: area.height / 2 });
      const part = createPart(now, type, middle);
      change(addPart(now, part));
      select({ kind: 'part', id: part.id });
      const place = toScreen(shownView, partBox(part));
      const outside =
        place.x < edges.left || place.y < 0 || place.x > area.width - edges.right - 40 || place.y > area.height - 40;
      if (outside) {
        const boxes = [...now.parts, part].map(partBox);
        changeView(moveRight(fitBox(unionBox(boxes), free, area.height, shownView.zoom, 34), edges.left));
      }
    },
    [shownView, area, edges, change, select, changeView],
  );
  useEffect(() => {
    if (area.width > 0) onReady({ add });
  }, [onReady, add, area.width]);

  useEffect(() => {
    if (!incoming) return;
    const drop = (event: globalThis.PointerEvent) => {
      useCircuitUi.setState({ incoming: null });
      // The panels lie on the circuit; what is let go over them goes back.
      const inside = document.elementFromPoint(event.clientX, event.clientY)?.closest('.canvas');
      if (!held || !inside) return;
      const placed = dropPart(project, { ...held, id: newId() });
      if (placed) {
        change(addPart(project, placed));
        select({ kind: 'part', id: placed.id });
      } else showMessage(t('circuit.holesTaken'));
    };
    window.addEventListener('pointerup', drop);
    return () => window.removeEventListener('pointerup', drop);
  }, [incoming, held, project, change, select, t]);

  // --- Pointer -------------------------------------------------------------------------------------
  const finishWire = (from: WireEnd, hit: EndHit | null) => {
    setGesture(null);
    if (!hit) return;
    const result = addWire(project, from, hit.end);
    if (!result) return;
    change(result.circuit);
    select(null);
  };

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (event.button === 1) event.preventDefault();
    if (event.button === 2) return;
    const screen = local(event);
    setPointer(screen);
    if (gesture?.kind === 'wire') {
      const hit = hitEnd(project, toCircuit(shownView, screen), 18, gesture.from);
      if (hit) finishWire(gesture.from, hit);
      else setGesture(null);
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = toCircuit(shownView, screen);
    const target = event.target as Element;
    const wire = target.closest('[data-wire]')?.getAttribute('data-wire');
    const hit = event.button === 0 ? hitEnd(project, point, 10) : null;
    if (hit && takesEnd(project, hit, drawingAt(target))) {
      setGesture({ kind: 'wire', from: hit.end, screen, sticky: false });
      return;
    }
    if (wire && event.button === 0) {
      select({ kind: 'wire', id: wire });
      return;
    }
    const part = target.closest('[data-part]')?.getAttribute('data-part');
    if (part && event.button === 0) {
      setGesture({ kind: 'move', id: part, start: point, screen, dx: 0, dy: 0, moved: false });
      return;
    }
    setGesture({ kind: 'pan', start: screen, view: shownView, moved: false });
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const screen = local(event);
    setPointer(screen);
    const drawing = drawingAt(event.target as Element);
    setOver((before) => (before?.id === drawing?.id && before?.kind === drawing?.kind ? before : drawing));
    if (gesture?.kind === 'pan') {
      const moved = gesture.moved || Math.hypot(screen.x - gesture.start.x, screen.y - gesture.start.y) > DRAG_START;
      if (!moved) return;
      if (!gesture.moved) setGesture({ ...gesture, moved });
      changeView({
        ...gesture.view,
        x: gesture.view.x + screen.x - gesture.start.x,
        y: gesture.view.y + screen.y - gesture.start.y,
      });
    } else if (gesture?.kind === 'move') {
      const moved = gesture.moved || Math.hypot(screen.x - gesture.screen.x, screen.y - gesture.screen.y) > DRAG_START;
      if (!moved) return;
      const point = toCircuit(shownView, screen);
      setGesture({ ...gesture, moved, dx: point.x - gesture.start.x, dy: point.y - gesture.start.y });
    }
  };

  const onPointerUp = (event: PointerEvent<SVGSVGElement>) => {
    const screen = local(event);
    if (gesture?.kind === 'pan') {
      if (!gesture.moved) select(null);
      setGesture(null);
    } else if (gesture?.kind === 'move') {
      setGesture(null);
      if (!gesture.moved) {
        select({ kind: 'part', id: gesture.id });
        return;
      }
      const part = project.parts.find((item) => item.id === gesture.id)!;
      const placed = dropPart(project, { ...part, x: part.x + gesture.dx, y: part.y + gesture.dy });
      if (placed) {
        change(tidyBoard(movePart(project, part.id, placed.x - part.x, placed.y - part.y)));
        select({ kind: 'part', id: part.id });
      } else showMessage(t('circuit.holesTaken'));
    } else if (gesture?.kind === 'wire' && !gesture.sticky) {
      const moved = Math.hypot(screen.x - gesture.screen.x, screen.y - gesture.screen.y) > 8;
      const hit = hitEnd(project, toCircuit(shownView, screen), 18, gesture.from);
      // A hand that slips a little on the same pin still means a click.
      const same = hit?.end.part === gesture.from.part && hit.end.pin === gesture.from.pin;
      if (moved && !same) finishWire(gesture.from, hit);
      else setGesture({ ...gesture, sticky: true });
    }
  };

  const onWheel = (event: WheelEvent<SVGSVGElement>) => {
    changeView(zoomAt(shownView, local(event), shownView.zoom * Math.exp(-event.deltaY * 0.0015)));
  };

  const onContextMenu = (event: MouseEvent<SVGSVGElement>) => {
    event.preventDefault();
    if (gesture?.kind === 'wire') {
      setGesture(null);
      return;
    }
    const id = (event.target as Element).closest('[data-part]')?.getAttribute('data-part');
    const part = project.parts.find((item) => item.id === id);
    if (part) setMenu({ x: event.clientX, y: event.clientY, type: part.type });
  };

  // --- Keyboard ------------------------------------------------------------------------------------
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (useNav.getState().library !== null) return;
      if ((event.target as Element).closest('input, textarea, dialog, .menu')) return;
      const store = useProject.getState();
      const ui = useCircuitUi.getState();
      const now = store.project;
      if (!now) return;
      const key = event.key.toLowerCase();
      const part = ui.selection?.kind === 'part' ? now.parts.find((item) => item.id === ui.selection?.id) : undefined;
      if (event.ctrlKey || event.metaKey) {
        if (key === 'z' && !event.shiftKey) store.undo();
        else if (key === 'y' || key === 'z') store.redo();
        else if (key === 'c' && part && !isBoard(part.type)) useCircuitUi.setState({ clipboard: part });
        else if (key === 'v' && ui.clipboard) {
          const box = partBox(ui.clipboard);
          const copy = placeNear(
            now,
            { ...ui.clipboard, id: newId() },
            { x: box.x + box.width * 1.5 + 20, y: box.y + box.height / 2 },
          );
          store.changeCircuit(addPart(now, copy));
          ui.select({ kind: 'part', id: copy.id });
        } else return;
        event.preventDefault();
        return;
      }
      if (key === 'escape') {
        setGesture(null);
        ui.select(null);
      } else if ((key === 'delete' || key === 'backspace') && ui.selection) {
        if (ui.selection.kind === 'wire') store.changeCircuit(removeWire(now, ui.selection.id));
        else if (!(part && isBoard(part.type))) store.changeCircuit(removePart(now, ui.selection.id));
        ui.select(null);
      } else if (part && key.startsWith('arrow')) {
        event.preventDefault();
        const step = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }[key]!;
        // One hole; taken holes and the gap in the middle are jumped over.
        for (let holes = 1; holes <= 8; holes++) {
          const dx = step[0]! * 20 * holes;
          const dy = step[1]! * 20 * holes;
          const placed = dropPart(now, { ...part, x: part.x + dx, y: part.y + dy });
          if (!placed) continue;
          const wrongWay =
            (placed.x - part.x) * step[0]! + (placed.y - part.y) * step[1]! <= 0 ||
            (step[0] === 0 ? placed.x !== part.x : placed.y !== part.y);
          if (wrongWay) continue;
          store.changeCircuit(tidyBoard(movePart(now, part.id, placed.x - part.x, placed.y - part.y)));
          break;
        }
      } else if (part && key === 'r') rotateSelected(now, part.id, t('circuit.cannotTurn'));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [t]);

  // --- Drawing -------------------------------------------------------------------------------------
  const selected = selection?.kind === 'part' ? circuit.parts.find((part) => part.id === selection.id) : undefined;
  const outline = (part: PartInstance, color: string) => {
    const box = partBox(part);
    const shape = { x: box.x - 6, y: box.y - 6, width: box.width + 12, height: box.height + 12, rx: 14 };
    return (
      <g key={part.id} fill="none" pointerEvents="none">
        <rect {...shape} stroke={color} strokeWidth="22" opacity=".14" />
        <rect {...shape} stroke={color} strokeWidth="12" opacity=".3" />
        <rect {...shape} stroke={color} strokeWidth="4" />
      </g>
    );
  };
  const pullEnd = pull && pointer ? (hover?.end ?? toCircuit(shownView, pointer)) : null;
  const pullPoints = pull && pullEnd ? wirePoints(circuit, pull.from, pullEnd, paths) : [];
  const incomingBox = incoming ? partDef(incoming.type).box : null;
  const label = hover && endName(t, circuit, hover.under);
  const hoverBoard = hover && circuit.parts.find((part) => part.id === hover.under.part && isBoard(part.type));
  const hoverPin = hoverBoard && pinDef(hoverBoard.type, hover.under.pin);
  /** The name of a board pin stands outside the board, so it does not hide the pins beside it. */
  const boardLabel = () => {
    if (!hoverBoard || !hoverPin) return null;
    const ways = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;
    const [x, y] = ways[hoverPin.exit ?? 'up'];
    const out = rotate({ x, y }, hoverBoard.rotation);
    const pin = toScreen(shownView, pinPosition(hoverBoard, hoverPin.id));
    const away = 20 * scaleOf(shownView) + 24;
    return { left: pin.x + out.x * away, top: pin.y + out.y * away, transform: 'translate(-50%, -50%)' };
  };

  return (
    <div className="canvas" data-gesture={gesture?.kind}>
      <svg
        ref={svg}
        role="application"
        aria-label={t('circuit.canvas')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => setGesture(null)}
        onPointerLeave={() => setPointer(null)}
        onWheel={onWheel}
        onContextMenu={onContextMenu}
        style={{ cursor: hover ? 'crosshair' : moving ? 'grabbing' : over && !gesture ? 'pointer' : undefined }}
      >
        <g transform={transformOf(shownView)}>
          <CircuitPicture circuit={circuit} glowWires={glowWires} wirePaths={paths} />
          {framed.map((part) => outline(part, '#F5820B'))}
          {selected && outline(selected, '#1463E0')}
          <g pointerEvents="none">
            {joined.map((place) => (
              <circle key={`${place.x},${place.y}`} cx={place.x} cy={place.y} r="8" fill="#17C3FF" opacity=".55" />
            ))}
            {seat?.holes.map((hole) => (
              <circle
                key={`${hole.x},${hole.y}`}
                cx={hole.x}
                cy={hole.y}
                r="10"
                fill={hole.free ? '#19C37D' : '#E0342B'}
                stroke="#fff"
                strokeWidth="2.5"
              />
            ))}
          </g>
          <PinChips circuit={circuit} />
          {pull && pullEnd && (
            <g pointerEvents="none" opacity=".85">
              {'part' in pullEnd ? (
                <WireArt points={pullPoints} color="#2F8CFF" />
              ) : (
                <path
                  d={wirePath(pullPoints)}
                  fill="none"
                  stroke="#2F8CFF"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </g>
          )}
          {hoverBoard && hoverPin && (
            <g transform={`translate(${hoverBoard.x} ${hoverBoard.y}) rotate(${hoverBoard.rotation})`}>
              <rect
                className="pin-column"
                {...pinColumn(hoverBoard.type, hoverPin)}
                rx="6"
                fill="#17C3FF"
                fillOpacity=".35"
                stroke="#fff"
                strokeWidth="2.5"
                pointerEvents="none"
              />
            </g>
          )}
          {hover && (
            <circle
              {...(({ x, y }) => ({ cx: x, cy: y }))(endPosition(circuit, hover.end)!)}
              r="11"
              fill="none"
              stroke="#1463E0"
              strokeWidth="4"
              pointerEvents="none"
            />
          )}
        </g>
      </svg>
      {label && pointer && (
        <span className="end-label" style={boardLabel() ?? { left: pointer.x + 16, top: pointer.y - 36 }}>
          {label}
        </span>
      )}
      {!gesture && !incoming && <PartMenu circuit={circuit} view={shownView} area={area} edges={edges} />}
      <IssueChip />
      <ZoomBar
        zoom={shownView.zoom}
        onZoom={(zoom) =>
          changeView(zoomAt(shownView, { x: (edges.left + area.width - edges.right) / 2, y: area.height / 2 }, zoom))
        }
        onFit={() => changeView(fit(area))}
      />
      {incoming && incomingBox && (
        <svg
          className="incoming"
          viewBox={`${incomingBox.x} ${incomingBox.y} ${incomingBox.width} ${incomingBox.height}`}
          style={{
            left: incoming.x,
            top: incoming.y,
            width: incomingBox.width * scaleOf(shownView),
            height: incomingBox.height * scaleOf(shownView),
          }}
        >
          <PartArtView type={incoming.type} props={defaultProps(incoming.type)} />
        </svg>
      )}
      {menu && (
        <Menu
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          items={[{ id: 'help', label: t('common.whatIsThis'), icon: <HelpIcon />, run: () => setHelp(menu.type) }]}
        />
      )}
      {help && <PartHelp type={help} onClose={() => setHelp(null)} />}
      <span className="visually-hidden" aria-live="polite">
        {selected ? partName(t, selected.type) : ''}
      </span>
    </div>
  );
}
