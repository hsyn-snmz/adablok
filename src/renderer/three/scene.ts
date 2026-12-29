import {
  Box3,
  BoxGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  ShadowMaterial,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
  type Object3D,
  type Texture,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { LiveState } from '@parts/art-types';
import { BREADBOARD_TOP, WIRE_RADIUS } from '@parts/common/heights';
import { Kit, Stock } from '@parts/common/kit';
import { propsOf } from '@parts/registry';
import type { Box } from '@parts/types';
import type { Circuit, PartInstance } from '@shared/project-schema';
import { placeParts, settingsOf, solidsOf, type PlacedPart, type Solid } from './place';
import { layWires3d, type LaidWire } from './wires';

const NO_STATE: LiveState = {};
const FLIGHT = 0.7;
const BLINK = 400;
/** Slower pictures than this make the drawing lighter. */
const SLOW_MS = 42;
const SAMPLE = 20;
const TILTED = new Vector3(-0.12, 1.15, 1);
const FROM_ABOVE = new Vector3(0, 1, 0.0001);

/** Everything that decides the shape of the scene, but not what the simulation changes. */
const shapeOf = ({ parts, wires }: Circuit) =>
  JSON.stringify([parts.map((part) => [part.id, part.type, part.x, part.y, part.rotation, settingsOf(part)]), wires]);

const moves = (object: Object3D): boolean => object.userData['moves'] === true;
function hasMoving(root: Object3D): boolean {
  let found = false;
  root.traverse((object) => void (found ||= moves(object)));
  return found;
}
/** Joins all meshes with the same paint that do not move on their own; thousands of small bodies would be slow. */
function join(roots: readonly Object3D[], into: Object3D): void {
  const back = into.matrixWorld.clone().invert();
  const groups = new Map<string, { material: Material; shadow: boolean; geometries: BufferGeometry[] }>();
  const joined: Mesh[] = [];
  const collect = (object: Object3D) => {
    if (object instanceof Mesh) {
      const material = object.material as Material;
      const key = `${material.uuid} ${object.castShadow}`;
      const group = groups.get(key) ?? { material, shadow: object.castShadow, geometries: [] };
      const source = object.geometry as BufferGeometry;
      const geometry = source.index ? source.toNonIndexed() : source.clone();
      geometry.applyMatrix4(object.matrixWorld).applyMatrix4(back);
      geometry.clearGroups();
      group.geometries.push(geometry);
      groups.set(key, group);
      source.dispose();
      joined.push(object);
    }
    for (const child of object.children) if (!moves(child)) collect(child);
  };
  for (const root of roots) collect(root);
  for (const mesh of joined) mesh.removeFromParent();
  for (const { material, shadow, geometries } of groups.values()) {
    const mesh = new Mesh(mergeGeometries(geometries), material);
    for (const geometry of geometries) geometry.dispose();
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    into.add(mesh);
  }
}

/** Room for the buttons that lie over the view, in pixels. */
export interface Margin {
  top: number;
  bottom: number;
  right: number;
  /** Without it nothing lies on the left. */
  left?: number;
}

export interface SceneEvents {
  /** The camera or the size has changed, so places on the screen have too. */
  onView: () => void;
  /** The user turned, moved or zoomed the view with the mouse. */
  onTurn: () => void;
  /** The graphics card gave up. */
  onLost: () => void;
}

/** The circuit in 3D. It knows nothing about React; the drawing is only renewed when something has changed. */
export class CircuitScene {
  private readonly renderer: WebGLRenderer;
  protected readonly scene = new Scene();
  protected readonly camera = new PerspectiveCamera(30, 1, 40, 16000);
  readonly controls: OrbitControls;
  protected readonly sun = new DirectionalLight('#fff6e6', 2.3);
  /** Takes the place of the surroundings in the lightest picture. */
  private readonly sky = new HemisphereLight('#ffffff', '#c9ced8', 2.2);
  private readonly surroundings: Texture | null;
  private stock = new Stock();
  private world = new Group();
  private shape = '';
  private builds = 0;
  private placed = new Map<string, PlacedPart>();
  private parts: PartInstance[] = [];
  private solids: Solid[] = [];
  protected wires: LaidWire[] = [];
  private halos = new Group();
  private frames = new Group();
  private readonly shown = new Map<string, string>();
  /** Parts that throw another shadow when they change. */
  private moving = new Set<string>();
  private seen = '';
  private states: ReadonlyMap<string, LiveState> = new Map();
  private glowing = '';
  private framed = '';
  private flight: { target: Vector3; position: Vector3; from: [Vector3, Vector3]; time: number } | null = null;
  /** The view fits the window until the user turns it. */
  private fitted: 'tilted' | 'above' | null = 'tilted';
  private frame = 0;
  private last = 0;
  private samples: number[] = [];
  private probing = SAMPLE;
  /** 0 is the full picture; 1 has fewer points and 2 has no shadows. */
  protected lightness = 0;
  private blinkOn = true;
  private readonly blinkTimer: ReturnType<typeof setInterval>;
  private readonly watcher: ResizeObserver;
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private gone = false;

  constructor(
    private readonly host: HTMLElement,
    private margin: Margin,
    private readonly events: SceneEvents,
  ) {
    // Without a graphics card the processor draws everything, so it starts with the lightest picture.
    const slow = drawsWithoutCard();
    this.renderer = new WebGLRenderer({ antialias: !slow, alpha: true });
    const { renderer } = this;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.toneMapping = NeutralToneMapping;
    host.prepend(renderer.domElement);
    renderer.domElement.addEventListener('webglcontextlost', this.lost);
    this.surroundings = slow ? null : surroundingsFor(renderer);
    this.scene.environment = this.surroundings;
    this.scene.environmentIntensity = 0.55;

    this.sun.castShadow = true;
    Object.assign(this.sun.shadow, { bias: -0.0004, normalBias: 1.2, radius: 4 });
    this.sun.shadow.mapSize.set(4096, 4096);
    this.sky.visible = false;
    this.scene.add(this.sun, this.sun.target, this.sky);
    const table = new Mesh(
      new CircleGeometry(12000, 48).rotateX(-Math.PI / 2),
      new ShadowMaterial({ color: '#17306a', opacity: 0.26 }),
    );
    table.receiveShadow = true;
    table.renderOrder = -1;
    this.scene.add(table, this.world, this.halos, this.frames);

    this.controls = new OrbitControls(this.camera, renderer.domElement);
    Object.assign(this.controls, {
      enableDamping: !this.calm,
      maxPolarAngle: 1.5,
      minDistance: 220,
      maxDistance: 11000,
    });
    this.controls.addEventListener('start', this.byHand);
    this.controls.addEventListener('change', this.request);
    this.watcher = new ResizeObserver(this.resize);
    this.watcher.observe(host);
    this.blinkTimer = setInterval(() => {
      this.blinkOn = !this.blinkOn;
      let blinks = false;
      for (const { model } of this.placed.values()) {
        model.blink?.(this.blinkOn);
        blinks ||= model.blink !== undefined;
      }
      if (blinks) this.request();
    }, BLINK);
    if (slow) this.lighten(2);
    this.resize();
  }

  // --- What is shown -------------------------------------------------------------------------------
  setCircuit(circuit: Circuit): void {
    const shape = shapeOf(circuit);
    this.parts = circuit.parts;
    if (shape !== this.shape) {
      const first = this.shape === '';
      this.shape = shape;
      this.build(circuit);
      if (first || this.fitted) this.fit(this.fitted === 'above', !first);
    }
    this.show();
  }
  private build(circuit: Circuit): void {
    this.builds++;
    this.clear();
    const placed = placeParts(circuit, this.stock);
    this.solids = solidsOf(placed);
    this.wires = layWires3d(circuit, placed, this.solids);
    this.placed = new Map(placed.map((item) => [item.part.id, item]));
    const roots = placed.map(({ root }) => root);
    this.moving = new Set(placed.filter(({ root }) => hasMoving(root)).map(({ part }) => part.id));
    roots.push(this.wireModels());

    // Whatever moves or shines stays inside its part, everything else becomes one body per paint.
    this.world.add(...roots);
    this.world.updateMatrixWorld(true);
    const moving: Object3D[] = [];
    for (const root of roots) root.traverse((object) => void (moves(object) && moving.push(object)));
    join(roots, this.world);
    for (const group of moving) join(group.children, group);
    const all = this.bounds();
    const middle = all.getCenter(new Vector3());
    const size = all.getSize(new Vector3());
    const reach = Math.hypot(size.x, size.z) / 2 + 120;
    this.sun.position.set(middle.x - reach * 0.36, 1700, middle.z - reach * 0.5);
    this.sun.target.position.set(middle.x, 0, middle.z);
    Object.assign(this.sun.shadow.camera, {
      left: -reach,
      right: reach,
      top: reach,
      bottom: -reach,
      near: 50,
      far: 4500,
    });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.shadows();
  }
  /** Wires with the plugs at their ends. */
  private wireModels(): Group {
    const kit = new Kit(this.stock, 'wires');
    const black = kit.paint('#20242c', 0.55);
    const group = new Group();
    for (const { color, points, ends } of this.wires) {
      const paint = kit.paint(color.toUpperCase() === '#343A46' ? '#2a2f39' : color, 0.38);
      const tube = new Mesh(this.tube(points, WIRE_RADIUS), paint);
      tube.castShadow = true;
      group.add(tube);
      for (const { kind, at, away } of ends) {
        /** A plug around the wire from `back` behind the pin to `front`. */
        const sleeve = (back: number, front: number, half: number) => {
          const [a, b] = [away.clone().multiplyScalar(-back), away.clone().multiplyScalar(front)];
          const wide = Math.abs(away.x) > Math.abs(away.y);
          const [x0, x1] = wide ? [Math.min(a.x, b.x), Math.max(a.x, b.x)] : [-half, half];
          const [z0, z1] = wide ? [-half, half] : [Math.min(a.y, b.y), Math.max(a.y, b.y)];
          kit.box(at.x + x0, at.z + z0, x1 - x0, z1 - z0, at.y - half, 2 * half, black, { r: 1.5 });
        };
        if (kind === 'socket') kit.box(at.x - 8.5, at.z - 8.5, 17, 17, at.y, 28, black, { r: 1.5 });
        else if (kind === 'pin') sleeve(14, 26, 8.5);
        else if (kind === 'cable') sleeve(16, 16, 7);
      }
    }
    group.add(kit.group);
    group.updateMatrixWorld(true);
    return group;
  }
  private tube(points: Vector3[], radius: number): TubeGeometry {
    return new TubeGeometry(new CatmullRomCurve3(points, false, 'centripetal'), points.length, radius, 9);
  }

  /** What the simulation says about every part; only parts with news are changed. */
  setStates(states: ReadonlyMap<string, LiveState>): void {
    this.states = states;
    this.show();
  }
  private show(): void {
    let [changed, moved] = [false, false];
    for (const part of this.parts) {
      const model = this.placed.get(part.id)?.model;
      if (!model?.update) continue;
      const state = this.states.get(part.id) ?? NO_STATE;
      const now = JSON.stringify([state, part.props]);
      if (this.shown.get(part.id) === now) continue;
      this.shown.set(part.id, now);
      model.update(state, propsOf(part));
      changed = true;
      moved ||= this.moving.has(part.id);
    }
    if (moved) this.shadows();
    else if (changed) this.request();
  }
  private shadows(): void {
    this.renderer.shadowMap.needsUpdate = true;
    this.request();
  }

  /** Wires that are pointed out, or that burn in a short circuit. */
  setGlow(ids: ReadonlySet<string>): void {
    const key = [...ids].sort().join();
    if (key === this.glowing) return;
    this.glowing = key;
    empty(this.halos, true);
    for (const { id, color, points } of this.wires) {
      if (!ids.has(id)) continue;
      const paint = new MeshBasicMaterial({ color, transparent: true, opacity: 0.36, depthWrite: false });
      this.halos.add(new Mesh(this.tube(points, 13), paint));
    }
    this.request();
  }
  /** Parts that are pointed out get a frame. */
  setFramed(ids: readonly string[]): void {
    const key = ids.join();
    if (key === this.framed) return;
    this.framed = key;
    empty(this.frames, true);
    for (const id of ids) {
      const box = this.boundsOf(id);
      if (!box) continue;
      box.expandByScalar(7);
      const size = box.getSize(new Vector3());
      const paint = new MeshBasicMaterial({ color: '#f5820b', transparent: true, opacity: 0.3, depthWrite: false });
      const frame = new Mesh(new BoxGeometry(size.x, size.y, size.z), paint);
      box.getCenter(frame.position);
      this.frames.add(frame);
    }
    this.request();
  }

  // --- Looking -------------------------------------------------------------------------------------
  private bounds(): Box3 {
    const box = new Box3();
    for (const solid of this.solids) box.union(solid.box);
    for (const { points } of this.wires) for (const point of points) box.expandByPoint(point);
    if (box.isEmpty()) box.set(new Vector3(0, 0, 0), new Vector3(600, BREADBOARD_TOP, 400));
    return box;
  }
  private boundsOf(part: string): Box3 | null {
    const box = new Box3();
    for (const solid of this.solids) if (solid.part === part) box.union(solid.box);
    return box.isEmpty() ? null : box;
  }
  /** Something on the edge was opened or closed. A picture the user has turned stays as it is. */
  setMargin(margin: Margin): void {
    this.margin = margin;
    if (this.fitted) this.fit(this.fitted === 'above');
  }
  /** Shows everything, from the front or from above. */
  fit(above = false, fly = true): void {
    this.fitted = above ? 'above' : 'tilted';
    const box = this.bounds();
    // The corners of every body, because the box around all of them would leave too much room.
    const corners = this.solids.flatMap((solid) => cornersOf(solid.box));
    for (const { points } of this.wires) corners.push(...points.filter((_, index) => index % 4 === 0));
    if (corners.length === 0) corners.push(...cornersOf(box));
    const eye = this.camera.clone();
    const target = box.getCenter(new Vector3());
    const away = (above ? FROM_ABOVE : TILTED).clone().normalize();
    const height = Math.max(1, this.host.clientHeight);
    const high = 1 - (2 * this.margin.top) / height;
    const low = -1 + (2 * this.margin.bottom) / height;
    const right = 1 - (2 * this.margin.right) / Math.max(1, this.host.clientWidth);
    const left = Math.max(-0.95, -1 + (2 * (this.margin.left ?? 0)) / Math.max(1, this.host.clientWidth));
    let far = 3000;
    for (let round = 0; round < 14; round++) {
      eye.position.copy(target).addScaledVector(away, far);
      eye.lookAt(target);
      eye.updateMatrixWorld();
      const seen = new Box3().setFromPoints(corners.map((corner) => corner.clone().project(eye)));
      const half = far * Math.tan((eye.fov * Math.PI) / 360);
      const aside = new Vector3().setFromMatrixColumn(eye.matrixWorld, 0);
      const up = new Vector3().setFromMatrixColumn(eye.matrixWorld, 1);
      target
        .addScaledVector(aside, ((seen.min.x + seen.max.x) / 2 - (right + left) / 2) * half * eye.aspect)
        .addScaledVector(up, ((seen.min.y + seen.max.y) / 2 - (high + low) / 2) * half);
      far *= Math.max((seen.max.x - seen.min.x) / (right - left), (seen.max.y - seen.min.y) / (high - low));
      far = Math.min(9000, Math.max(700, far));
    }
    this.flyTo(target, target.clone().addScaledVector(away, far), fly);
  }
  protected flyTo(target: Vector3, position: Vector3, fly = true): void {
    if (this.calm || !fly) {
      this.flight = null;
      this.controls.target.copy(target);
      this.camera.position.copy(position);
    } else
      this.flight = { target, position, from: [this.controls.target.clone(), this.camera.position.clone()], time: 0 };
    this.request();
  }
  zoom(factor: number): void {
    this.fitted = null;
    const { target } = this.flight ?? this.controls;
    const from = this.flight?.position ?? this.camera.position;
    const way = from.clone().sub(target);
    const length = Math.min(this.controls.maxDistance, Math.max(this.controls.minDistance, way.length() / factor));
    this.flyTo(target.clone(), target.clone().add(way.setLength(length)));
  }
  /** Goes around the circuit, in radians. */
  orbit(around: number, up: number): void {
    this.turned();
    const { target } = this.controls;
    const way = this.camera.position.clone().sub(target);
    const length = way.length();
    const polar = Math.min(this.controls.maxPolarAngle, Math.max(0.001, Math.acos(way.y / length) - up));
    const angle = Math.atan2(way.x, way.z) + around;
    this.camera.position
      .set(Math.sin(polar) * Math.sin(angle), Math.cos(polar), Math.sin(polar) * Math.cos(angle))
      .multiplyScalar(length)
      .add(target);
    this.request();
  }
  private readonly byHand = (): void => {
    this.turned();
    this.events.onTurn();
  };
  private readonly turned = (): void => {
    this.flight = null;
    this.fitted = null;
  };

  /** The part under a point of the window. */
  pick(clientX: number, clientY: number): string | null {
    const area = this.renderer.domElement.getBoundingClientRect();
    const ray = new Raycaster();
    const place = new Vector2(((clientX - area.x) / area.width) * 2 - 1, 1 - ((clientY - area.y) / area.height) * 2);
    ray.setFromCamera(place, this.camera);
    let nearest: string | null = null;
    let distance = Infinity;
    const hit = new Vector3();
    for (const { part, box } of this.solids) {
      if (!ray.ray.intersectBox(box, hit)) continue;
      const far = hit.distanceTo(ray.ray.origin);
      if (far < distance) [nearest, distance] = [part, far];
    }
    return nearest;
  }
  /** Where a part is seen, in pixels of the view. */
  boxOf(part: string): Box | null {
    const box = this.boundsOf(part);
    if (!box) return null;
    this.camera.updateMatrixWorld();
    const { clientWidth, clientHeight } = this.host;
    const xs: number[] = [];
    const ys: number[] = [];
    for (const corner of cornersOf(box)) {
      corner.project(this.camera);
      xs.push(((corner.x + 1) / 2) * clientWidth);
      ys.push(((1 - corner.y) / 2) * clientHeight);
    }
    const [x, y] = [Math.min(...xs), Math.min(...ys)];
    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
  }

  // --- Drawing -------------------------------------------------------------------------------------
  readonly request = (): void => {
    if (!this.frame && !this.gone) this.frame = requestAnimationFrame(this.draw);
  };
  private readonly draw = (now: number): void => {
    this.frame = 0;
    const passed = now - this.last;
    this.last = now;
    if (this.flight) {
      const { target, position, from } = this.flight;
      const time = (this.flight.time = Math.min(1, this.flight.time + Math.min(50, passed) / 1000 / FLIGHT));
      const share = time * time * (3 - 2 * time);
      this.controls.target.lerpVectors(from[0], target, share);
      this.camera.position.lerpVectors(from[1], position, share);
      if (time === 1) this.flight = null;
      this.request();
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    const { clientWidth, clientHeight } = this.host;
    const seen = [...this.camera.matrixWorld.elements, clientWidth, clientHeight, this.builds].join();
    if (seen !== this.seen) {
      this.seen = seen;
      this.events.onView();
    }
    if (this.probing > 0) {
      this.probing--;
      this.request();
    }
    this.watchSpeed(passed);
  };
  /** Pictures that follow each other show how fast this computer is. */
  private watchSpeed(passed: number): void {
    if (passed > 400 || this.lightness === 2) return;
    this.samples.push(passed);
    if (this.samples.length < SAMPLE) return;
    // The middle one, because a single long pause says nothing.
    const middle = this.samples.sort((a, b) => a - b)[SAMPLE / 2]!;
    this.samples = [];
    if (middle < SLOW_MS || this.frame === 0) return;
    this.lighten(this.lightness + 1);
    this.probing = SAMPLE;
    this.resize();
    this.shadows();
  }
  private lighten(level: number): void {
    this.lightness = level;
    if (level === 2) {
      this.renderer.shadowMap.enabled = false;
      this.sun.castShadow = false;
      this.scene.environment = null;
      this.sky.visible = true;
    } else {
      this.sun.shadow.mapSize.set(1024, 1024);
      this.sun.shadow.map?.dispose();
      this.sun.shadow.map = null;
    }
  }
  private readonly resize = (): void => {
    const { clientWidth, clientHeight } = this.host;
    if (clientWidth === 0 || clientHeight === 0) return;
    this.renderer.setPixelRatio([Math.min(devicePixelRatio, 2), 1, 0.75][this.lightness]!);
    this.renderer.setSize(clientWidth, clientHeight);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
    if (this.fitted && this.shape) this.fit(this.fitted === 'above', false);
    this.request();
  };
  private readonly lost = (event: Event): void => {
    event.preventDefault();
    if (!this.gone) this.events.onLost();
  };

  /** The view as a PNG file on white. */
  async picture(): Promise<Uint8Array> {
    const { renderer } = this;
    const { clientWidth, clientHeight } = this.host;
    renderer.setPixelRatio(Math.max(1, Math.min(4, 2800 / clientWidth)));
    renderer.setSize(clientWidth, clientHeight);
    this.scene.background = new Color('#ffffff');
    renderer.shadowMap.needsUpdate = true;
    renderer.render(this.scene, this.camera);
    const png = new Promise<Blob | null>((resolve) => renderer.domElement.toBlob(resolve, 'image/png'));
    this.scene.background = null;
    const blob = await png;
    this.resize();
    if (!blob) throw new Error('The picture could not be made');
    return new Uint8Array(await blob.arrayBuffer());
  }
  private clear(): void {
    empty(this.world, false);
    empty(this.halos, true);
    empty(this.frames, true);
    this.glowing = this.framed = '';
    this.shown.clear();
    this.stock.dispose();
    this.stock = new Stock();
  }
  dispose(): void {
    this.gone = true;
    cancelAnimationFrame(this.frame);
    clearInterval(this.blinkTimer);
    this.watcher.disconnect();
    this.controls.dispose();
    this.clear();
    empty(this.scene, true);
    this.surroundings?.dispose();
    this.sun.dispose();
    this.renderer.domElement.removeEventListener('webglcontextlost', this.lost);
    this.renderer.dispose();
    // A window can only hold a few connections to the graphics card.
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}

/** Bright walls that are mirrored in metal and glass. */
function surroundingsFor(renderer: WebGLRenderer): Texture {
  const generator = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const { texture } = generator.fromScene(room, 0.04);
  room.dispose();
  generator.dispose();
  return texture;
}
function drawsWithoutCard(): boolean {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2');
  const info = context?.getExtension('WEBGL_debug_renderer_info');
  const name = info ? String(context!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|basic render/i.test(name);
}

const cornersOf = ({ min, max }: Box3): Vector3[] =>
  [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z));

/** Frees everything below `root`; paints of the stock are freed there. */
function empty(root: Object3D, paints: boolean): void {
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    if (paints) (object.material as Material).dispose();
  });
  root.clear();
}
