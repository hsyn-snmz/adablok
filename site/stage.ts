import {
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  Plane,
  PointLight,
  Raycaster,
  RepeatWrapping,
  ShadowMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type Texture,
} from 'three';
import type { LiveState } from '@parts/art-types';
import { BREADBOARD_TOP, WIRE_RADIUS } from '@parts/common/heights';
import { CircuitScene } from '@renderer/three/scene';
import type { Circuit } from '@shared/project-schema';
import { FAR, toneOf, UNIT } from './distance';

/** Right between the two eyes of the upright sensor. */
const EYE = new Vector3(505, BREADBOARD_TOP + 104, 334);
/** The canvas is larger than the place of the circuit, so that nothing is cut off when the view leans. See `.s-stand`. */
const ROOM = { side: 220, end: 70 };
/** The left eye sends the sound, the right one hears it. */
const SENDS = new Vector3(EYE.x - 96, EYE.y, EYE.z);
const HEARS = new Vector3(EYE.x + 96, EYE.y, EYE.z);
/** Which wires carry something, and when. A minus: against the direction in which the wire was laid. */
const FLOWS: { wires: string[]; color: string; on: (states: ReadonlyMap<string, LiveState>) => boolean }[] = [
  { wires: ['w2', 'w3'], color: '#7dffb4', on: (states) => shines(states, 'green') },
  { wires: ['w4', 'w5'], color: '#ffe27a', on: (states) => shines(states, 'yellow') },
  { wires: ['w6', 'w7'], color: '#ffb3a8', on: (states) => shines(states, 'red') },
  { wires: ['w9', 'w8'], color: '#ffb8e4', on: (states) => Boolean(states.get('buzzer1')?.['playing']) },
  // The sensor always works: it is fed, asked and answers.
  { wires: ['w1', '-w10', 'w13', '-w0'], color: '#ffd75a', on: () => true },
  { wires: ['w11', '-w12'], color: '#aee3ff', on: () => true },
];
const LAMPS = { green: '#19d857', yellow: '#ffc21f', red: '#ff2a1c' } as const;
const RINGS = 7;
/** Distance between two sparks in a wire, and how far they come in a second. */
const GAP = 84;
const SPEED = 190;

const shines = (states: ReadonlyMap<string, LiveState>, part: string) =>
  Number(states.get(part)?.['brightness'] ?? 0) > 0.05;

function painted(width: number, height: number, paint: (pen: CanvasRenderingContext2D) => void): Texture {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  paint(canvas.getContext('2d')!);
  return new CanvasTexture(canvas);
}
/** A spark with a tail behind it. */
const spark = () =>
  painted(128, 2, (pen) => {
    const fade = pen.createLinearGradient(0, 0, 128, 0);
    // Soft at both ends; the front is shorter than the tail.
    for (let at = 0; at <= 1.0001; at += 0.05) {
      const share = at < 0.72 ? at / 0.72 : (1 - at) / 0.28;
      fade.addColorStop(
        Math.min(1, at),
        `rgb(255 255 255 / ${(Math.max(0, share) ** 2 * (3 - 2 * share)).toFixed(3)})`,
      );
    }
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 128, 2);
  });
const glow = () =>
  painted(128, 128, (pen) => {
    const fade = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, 'rgb(255 255 255 / .95)');
    fade.addColorStop(0.22, 'rgb(255 255 255 / .5)');
    fade.addColorStop(1, 'rgb(255 255 255 / 0)');
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 128, 128);
  });

interface Flow {
  on: (states: ReadonlyMap<string, LiveState>) => boolean;
  paints: MeshBasicMaterial[];
  texture: Texture;
  level: number;
}

/** The circuit at the top of the page in 3D: a ball follows the mouse, sound goes to it and back, wires carry sparks. */
export class Stage extends CircuitScene {
  private readonly show3d = new Group();
  private readonly flows: Flow[] = [];
  private readonly lamps = new Map<string, PointLight>();
  private readonly rings: Mesh<TorusGeometry, MeshBasicMaterial>[] = [];
  private readonly ball: Mesh<SphereGeometry, MeshBasicMaterial>;
  private readonly halo: Sprite;
  private readonly ballLight = new PointLight('#fff', 0, 620, 1.1);
  private readonly tone = new Color();
  private readonly place = new Vector3(EYE.x, EYE.y, EYE.z + 300);
  private live: ReadonlyMap<string, LiveState> = new Map();
  private base: { target: Vector3; way: Vector3 } | null = null;
  private lean = new Vector2();
  private before = 0;

  constructor(
    private readonly stand: HTMLElement,
    private readonly label: HTMLElement,
    circuit: Circuit,
    onLost: () => void,
  ) {
    super(
      stand,
      { top: ROOM.end + 34, bottom: ROOM.end + 20, right: ROOM.side + 18, left: ROOM.side + 4 },
      { onView: () => {}, onTurn: () => {}, onLost },
    );
    // The page scrolls; the mouse only moves the ball.
    this.controls.enabled = false;
    stand.querySelector('canvas')!.style.touchAction = 'auto';
    this.controls.enableDamping = false;
    // Evening light, so that the lamps are seen on the boards.
    this.sun.intensity = 1.35;
    this.scene.environmentIntensity = 0.34;
    this.scene.traverse((object) => {
      if (object instanceof Mesh && object.material instanceof ShadowMaterial) {
        object.material.color.set('#000');
        object.material.opacity = 0.42;
      }
    });
    this.ball = new Mesh(new SphereGeometry(13, 28, 20), new MeshBasicMaterial({ color: '#fff' }));
    this.halo = new Sprite(new SpriteMaterial({ map: glow(), transparent: true, depthWrite: false, opacity: 0.85 }));
    this.halo.scale.setScalar(120);
    this.show3d.add(this.ball, this.halo, this.ballLight);
    for (let index = 0; index < RINGS; index++) {
      const ring = new Mesh(
        new TorusGeometry(1, 0.075, 8, 48),
        new MeshBasicMaterial({ transparent: true, depthWrite: false }),
      );
      this.rings.push(ring);
      this.show3d.add(ring);
    }
    this.scene.add(this.show3d);
    this.setCircuit(circuit);
    for (const part of circuit.parts) {
      const color = LAMPS[part.id as keyof typeof LAMPS];
      if (!color) continue;
      const lamp = new PointLight(color, 0, 420, 1.2);
      lamp.position.set(part.x + 20, BREADBOARD_TOP + 96, part.y + 34);
      this.lamps.set(part.id, lamp);
      this.show3d.add(lamp);
    }
    this.layFlows();
  }

  private layFlows(): void {
    const image = spark();
    for (const { wires, color, on } of FLOWS)
      for (const name of wires) {
        const wire = this.wires.find(({ id }) => id === name.replace('-', ''));
        if (!wire) continue;
        const points = name.startsWith('-') ? wire.points.toReversed() : wire.points;
        const curve = new CatmullRomCurve3(points, false, 'centripetal');
        const texture = image.clone();
        texture.wrapS = RepeatWrapping;
        texture.repeat.x = Math.max(1, Math.round(curve.getLength() / GAP));
        const paints = [
          [1.22, 1],
          [1.8, 0.3],
          [2.7, 0.16],
        ].map(([wide, opacity]) => {
          const paint = new MeshBasicMaterial({
            color,
            map: texture,
            transparent: true,
            depthWrite: false,
            opacity: 0,
          });
          paint.userData['full'] = opacity;
          this.show3d.add(new Mesh(new TubeGeometry(curve, points.length, WIRE_RADIUS * wide!, 9), paint));
          return paint;
        });
        this.flows.push({ on, paints, texture, level: 0 });
      }
  }

  /** The best view is kept, and the camera only leans a little from there. */
  protected override flyTo(target: Vector3, position: Vector3): void {
    this.base = { target: target.clone(), way: position.clone().sub(target) };
    super.flyTo(target, position, false);
  }

  override setStates(states: ReadonlyMap<string, LiveState>): void {
    this.live = states;
    super.setStates(states);
  }

  get tooSlow(): boolean {
    return this.lightness === 2;
  }

  /** Where a point of the window lies in front of the sensor; null when it is somewhere else. */
  private reach({ x, y }: { x: number; y: number }): Vector3 | null {
    const area = this.stand.getBoundingClientRect();
    const ray = new Raycaster();
    ray.setFromCamera(
      new Vector2(((x - area.x) / area.width) * 2 - 1, 1 - ((y - area.y) / area.height) * 2),
      this.camera,
    );
    const hit = ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -EYE.y), new Vector3());
    const inside =
      x > area.left + ROOM.side - 40 && x < area.right - ROOM.side + 40 && y > area.top && y < area.bottom - ROOM.end;
    if (!hit || !inside) return null;
    // Beside or behind the sensor the ball waits at the nearest place in front of it.
    hit.z = Math.max(hit.z, EYE.z + 22);
    hit.x = Math.max(EYE.x - 230, Math.min(EYE.x + 190, hit.x));
    return hit
      .sub(EYE)
      .clampLength(0, FAR * UNIT)
      .add(EYE);
  }

  /** Draws the next picture and says how far the ball is from the sensor, in centimetres. */
  step(now: number, pointer: { x: number; y: number } | null): number {
    const passed = Math.min(0.1, (now - this.before) / 1000);
    this.before = now;
    const time = now / 1000;
    const goal =
      (pointer && this.reach(pointer)) ??
      new Vector3(EYE.x + 70 * Math.sin(time * 0.7), EYE.y, EYE.z + 50 + 270 * (0.5 + 0.5 * Math.cos(time * 0.9)));
    this.place.lerp(goal, 1 - Math.exp(-passed * 14));
    const way = this.place.clone().sub(EYE);
    const length = way.length();
    const distance = Math.max(2, Math.min(FAR, Math.round(length / UNIT)));
    this.tone.set(toneOf(distance));

    this.ball.position.copy(this.place);
    this.halo.position.copy(this.place);
    this.ballLight.position.copy(this.place);
    this.ballLight.color.copy(this.tone);
    this.ballLight.intensity = 260;
    this.ball.material.color.copy(this.tone).lerp(new Color('#fff'), 0.45);
    this.halo.material.color.copy(this.tone);
    // Half of the rings go to the ball, the others come back.
    this.rings.forEach((ring, index) => {
      const share = (time * 0.75 + index / RINGS) % 1;
      const [eye, along] = share < 0.5 ? [SENDS, share * 2] : [HEARS, 2 - share * 2];
      ring.position.lerpVectors(eye, this.place, along);
      ring.lookAt(this.place);
      ring.scale.setScalar(44 - 26 * along);
      ring.material.color.copy(this.tone);
      ring.material.opacity = 0.8 * Math.sin(Math.PI * Math.min(1, along * 1.15)) ** 0.6;
    });

    for (const [part, lamp] of this.lamps) {
      const bright = Math.min(1, Number(this.live.get(part)?.['brightness'] ?? 0));
      lamp.intensity += (bright * 520 - lamp.intensity) * Math.min(1, passed * 18);
    }
    for (const flow of this.flows) {
      flow.level += (Number(flow.on(this.live)) - flow.level) * Math.min(1, passed * 9);
      flow.texture.offset.x = -((time * SPEED) / GAP) % 1;
      for (const paint of flow.paints) paint.opacity = flow.level * (paint.userData['full'] as number);
    }

    if (this.base) {
      const area = this.stand.getBoundingClientRect();
      const wish = pointer
        ? new Vector2(
            Math.max(-1, Math.min(1, (pointer.x - area.x - area.width / 2) / innerWidth)),
            Math.max(-1, Math.min(1, (pointer.y - area.y - area.height / 2) / innerHeight)),
          )
        : new Vector2(0.45 * Math.sin(time * 0.35), 0);
      this.lean.lerp(wish, 1 - Math.exp(-passed * 3));
      const { target, way: from } = this.base;
      const side = new Vector3(0, 1, 0);
      const eye = from.clone().applyAxisAngle(side, -this.lean.x * 0.3);
      eye.applyAxisAngle(new Vector3(1, 0, 0), this.lean.y * 0.14);
      this.controls.target.copy(target);
      this.camera.position.copy(target).add(eye);
      this.camera.lookAt(target);
      this.camera.updateMatrixWorld();
    }
    const seen = this.place.clone().project(this.camera);
    const { clientWidth, clientHeight } = this.stand;
    // Without room on the right the number goes to the other side of the ball.
    const x = ((seen.x + 1) / 2) * clientWidth;
    const wide = this.label.offsetWidth + 26;
    const left = x + wide > clientWidth - ROOM.side + 24 ? x - wide : x + 26;
    this.label.style.transform = `translate(${left}px, ${((1 - seen.y) / 2) * clientHeight - 20}px)`;
    this.request();
    return distance;
  }

  override dispose(): void {
    for (const { texture } of this.flows) texture.dispose();
    this.halo.material.map?.dispose();
    super.dispose();
  }
}

export function openStage(host: HTMLElement, label: HTMLElement, circuit: Circuit, onLost: () => void): Stage {
  return new Stage(host, label, circuit, onLost);
}
