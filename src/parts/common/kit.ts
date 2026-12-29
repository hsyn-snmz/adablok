import {
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Path,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Texture,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three';
import type { ArtProps, LiveState } from '../art-types';

/*
 * Building blocks of the 3D models. One unit is one unit of the drawings (20 units are 2.54 mm).
 * x and z are x and y of the drawing, y is the height, so a model lies on the table just as it is drawn.
 * Known heights are those of real parts, the others are close to them.
 */

/** How a wire ends at a pin. */
export interface WireEndShape {
  /**
   * `hole` goes into the breadboard and `socket` into a pin row from above. `pin` is a straight pin that sticks out of
   * the side, `screw` a terminal, `cable` the end of a cable of the part and `leg` a leg that points down.
   */
  kind: 'hole' | 'socket' | 'pin' | 'screw' | 'cable' | 'leg';
  /** Height of the pin above the ground of the part. */
  y: number;
}
export interface PartModel {
  end: WireEndShape | ((pin: string) => WireEndShape);
  update?: (state: LiveState, props: ArtProps['props']) => void;
  /** Called again and again for something that blinks. */
  blink?: (on: boolean) => void;
}
export type BuildModel = (kit: Kit, props: ArtProps['props']) => PartModel;

export type Xyz = [x: number, y: number, z: number];
type Pen = CanvasRenderingContext2D;
type Draw = (pen: Pen) => void;

const FONT = "'Lexend Variable', sans-serif";
const inPage = () => typeof document !== 'undefined';

/** Materials and pictures that several parts share. */
export class Stock {
  private readonly materials = new Map<string, Material>();
  private readonly own: Material[] = [];
  private readonly textures: Texture[] = [];
  private glowTexture?: Texture;

  shared<T extends Material>(key: string, make: () => T): T {
    let material = this.materials.get(key);
    if (!material) this.materials.set(key, (material = make()));
    return material as T;
  }
  keep<T extends Material>(material: T): T {
    this.own.push(material);
    return material;
  }
  picture(canvas: HTMLCanvasElement): CanvasTexture {
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    this.textures.push(texture);
    return texture;
  }
  /** A soft round spot. */
  glow(): Texture {
    if (this.glowTexture) return this.glowTexture;
    if (!inPage()) return (this.glowTexture = new Texture());
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const pen = canvas.getContext('2d')!;
    const spot = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
    spot.addColorStop(0, 'rgba(255,255,255,.95)');
    spot.addColorStop(0.3, 'rgba(255,255,255,.45)');
    spot.addColorStop(1, 'rgba(255,255,255,0)');
    pen.fillStyle = spot;
    pen.fillRect(0, 0, 128, 128);
    return (this.glowTexture = this.picture(canvas));
  }
  dispose(): void {
    for (const thing of [...this.materials.values(), ...this.own, ...this.textures]) thing.dispose();
  }
}

export function roundRect(x: number, z: number, width: number, depth: number, radius: number): Shape {
  const r = Math.min(radius, width / 2 - 0.01, depth / 2 - 0.01);
  const shape = new Shape();
  shape.moveTo(x + r, z).lineTo(x + width - r, z);
  shape.quadraticCurveTo(x + width, z, x + width, z + r).lineTo(x + width, z + depth - r);
  shape.quadraticCurveTo(x + width, z + depth, x + width - r, z + depth).lineTo(x + r, z + depth);
  shape
    .quadraticCurveTo(x, z + depth, x, z + depth - r)
    .lineTo(x, z + r)
    .quadraticCurveTo(x, z, x + r, z);
  return shape;
}
export function polygon(points: readonly (readonly [number, number])[]): Shape {
  return new Shape(points.map(([x, z]) => new Vector2(x, z)));
}

/** Turns a moving group clockwise as seen from above, like `rotate` in the drawings. */
export const turn = (group: Object3D, degrees: number): void => {
  group.rotation.y = (-degrees * Math.PI) / 180;
};

export interface Glow {
  (color: string | Color | null, strength?: number): void;
}

/** Makes one part. Everything is added to `group`. */
export class Kit {
  readonly group = new Group();
  private target: Object3D = this.group;
  private prints = 0;

  constructor(
    private readonly stock: Stock,
    /** Equal names have equal pictures. */
    private readonly name: string,
  ) {}

  // --- Materials -----------------------------------------------------------------------------------
  paint(color: string, roughness = 0.5, metalness = 0): MeshStandardMaterial {
    return this.stock.shared(
      `${color} ${roughness} ${metalness}`,
      // Plastic shines less than the usual value, so that its colour stays the same from above.
      () => new MeshPhysicalMaterial({ color, roughness, metalness, specularIntensity: metalness > 0 ? 1 : 0.35 }),
    );
  }
  get metal() {
    return this.paint('#b4bcc5', 0.42, 0.75);
  }
  get gold() {
    return this.paint('#d9b04c', 0.3, 0.9);
  }
  get black() {
    return this.paint('#1c2027', 0.5);
  }
  /** A paint of this part alone, whose colour or light can change. */
  ownPaint(color: string, roughness = 0.5): MeshStandardMaterial {
    return this.stock.keep(new MeshPhysicalMaterial({ color, roughness, specularIntensity: 0.35 }));
  }
  clear(color: string, opacity: number): MeshPhysicalMaterial {
    return this.stock.keep(
      new MeshPhysicalMaterial({ color, roughness: 0.12, transparent: true, opacity, clearcoat: 1 }),
    );
  }

  // --- Bodies --------------------------------------------------------------------------------------
  private add(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = !material.transparent;
    mesh.receiveShadow = true;
    // Wires go around everything that is solid.
    mesh.userData['solid'] = true;
    this.target.add(mesh);
    return mesh;
  }
  /** A flat body with the given outline, from height `y` on, with soft edges. */
  slab(shape: Shape, y: number, height: number, material: Material, bevel = 1.2): Mesh {
    const soft = Math.min(bevel, height / 2 - 0.05);
    const geometry = new ExtrudeGeometry(shape, {
      depth: height - 2 * soft,
      bevelThickness: soft,
      bevelSize: soft,
      bevelOffset: -soft,
      bevelSegments: 2,
      curveSegments: 8,
    });
    geometry.rotateX(Math.PI / 2);
    return this.add(geometry, material, 0, y + height - soft, 0);
  }
  box(
    x: number,
    z: number,
    width: number,
    depth: number,
    y: number,
    height: number,
    material: Material,
    { r = 2, bevel = 1.2 } = {},
  ): Mesh {
    if (Math.min(width, depth, height) < 7 && r <= 1)
      return this.add(new BoxGeometry(width, height, depth), material, x + width / 2, y + height / 2, z + depth / 2);
    return this.slab(roundRect(x, z, width, depth, r), y, height, material, bevel);
  }
  /** A round body that stands on `y`. */
  cyl(x: number, z: number, radius: number, y: number, height: number, material: Material, top = radius): Mesh {
    return this.add(new CylinderGeometry(top, radius, height, radius > 12 ? 36 : 16), material, x, y + height / 2, z);
  }
  /** A round bar between two points. */
  rod(from: Xyz, to: Xyz, radius: number, material: Material): Mesh {
    const [a, b] = [new Vector3(...from), new Vector3(...to)];
    const way = b.clone().sub(a);
    const mesh = this.add(new CylinderGeometry(radius, radius, way.length(), radius > 12 ? 32 : 12), material);
    mesh.position.copy(a.add(b).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), way.normalize());
    return mesh;
  }
  tube(points: Xyz[], radius: number, material: Material, steps = points.length * 6): Mesh {
    const curve = new CatmullRomCurve3(
      points.map((point) => new Vector3(...point)),
      false,
      'centripetal',
    );
    return this.add(new TubeGeometry(curve, steps, radius, 10), material);
  }
  /** A turned body whose axis lies at height `y` and goes away from the pins, starting at `z`. */
  turned(profile: [radius: number, along: number][], x: number, y: number, z: number, material: Material): Mesh {
    const geometry = new LatheGeometry(
      profile.map(([radius, along]) => new Vector2(radius, along)),
      36,
    );
    return this.add(geometry.rotateX(-Math.PI / 2), material, x, y, z);
  }
  /** A turned body around the middle of the moving group, standing up. */
  turnedUp(profile: [radius: number, height: number][], material: Material): Mesh {
    return this.add(
      new LatheGeometry(
        profile.map(([radius, height]) => new Vector2(radius, height)),
        48,
      ),
      material,
    );
  }
  /** A bar whose outline is seen from the pins: x and height. */
  prism(points: [x: number, y: number][], z: number, length: number, material: Material): Mesh {
    const geometry = new ExtrudeGeometry(polygon(points), { depth: length, bevelEnabled: false });
    return this.add(geometry, material, 0, 0, z);
  }
  ball(x: number, y: number, z: number, [rx, ry, rz]: Xyz, material: Material): Mesh {
    const mesh = this.add(new SphereGeometry(1, 28, 18), material, x, y, z);
    mesh.scale.set(rx, ry, rz);
    return mesh;
  }
  /** Rings of sound above a round part; they are only seen while they are shown. */
  waves(x: number, z: number, y: number, radii: number[], color: string): (shown: boolean) => void {
    const material = this.stock.keep(new MeshBasicMaterial({ color, transparent: true, opacity: 0.6 }));
    const rings = this.moving(x, y, z, () => {
      radii.forEach((radius, index) => {
        const ring = this.add(new TorusGeometry(radius, 2.4, 8, 48).rotateX(Math.PI / 2), material, 0, index * 16, 0);
        ring.userData['solid'] = false;
      });
    });
    rings.visible = false;
    return (shown) => void (rings.visible = shown);
  }

  // --- Pictures ------------------------------------------------------------------------------------
  private canvas(x: number, z: number, width: number, depth: number, sharpness: number) {
    if (!inPage()) return null;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * sharpness);
    canvas.height = Math.round(depth * sharpness);
    const pen = canvas.getContext('2d')!;
    pen.scale(sharpness, sharpness);
    pen.translate(-x, -z);
    pen.textAlign = 'center';
    return { canvas, pen };
  }
  private sheet(x: number, z: number, width: number, depth: number, y: number, material: Material): Mesh {
    const plane = new PlaneGeometry(width, depth).rotateX(-Math.PI / 2);
    const mesh = this.add(plane, material, x + width / 2, y + 0.4, z + depth / 2);
    mesh.userData['solid'] = false;
    mesh.castShadow = false;
    return mesh;
  }
  private picturePaint(map: Texture | null, roughness: number) {
    return new MeshStandardMaterial({
      map,
      transparent: true,
      roughness,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  }
  /** A picture on top of a body, drawn with the places of the drawing. */
  print(x: number, z: number, width: number, depth: number, y: number, draw: Draw, sharpness = 3): Mesh {
    const key = `print ${this.name} ${this.prints++}`;
    const material = this.stock.shared(key, () => {
      const page = this.canvas(x, z, width, depth, sharpness);
      if (page) draw(page.pen);
      return this.picturePaint(page && this.stock.picture(page.canvas), 0.6);
    });
    return this.sheet(x, z, width, depth, y, material);
  }
  /** A picture that is drawn again when something changes. */
  screen(x: number, z: number, width: number, depth: number, y: number, sharpness = 3): (draw: Draw) => void {
    const page = this.canvas(x, z, width, depth, sharpness);
    const map = page && this.stock.picture(page.canvas);
    this.sheet(x, z, width, depth, y, this.stock.keep(this.picturePaint(map, 0.35)));
    return (draw) => {
      if (!page || !map) return;
      page.pen.clearRect(x, z, width, depth);
      draw(page.pen);
      map.needsUpdate = true;
    };
  }

  // --- Light ---------------------------------------------------------------------------------------
  /** Light around a lamp. */
  glow(x: number, y: number, z: number, size: number): Glow {
    const material = this.stock.keep(
      new SpriteMaterial({ map: this.stock.glow(), transparent: true, opacity: 0, depthWrite: false }),
    );
    material.toneMapped = false;
    const sprite = new Sprite(material);
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(size);
    sprite.visible = false;
    this.target.add(sprite);
    return (color, strength = 1) => {
      sprite.visible = color !== null && strength > 0;
      if (color !== null) material.color.set(color);
      material.opacity = Math.min(1, strength);
    };
  }

  // --- Moving --------------------------------------------------------------------------------------
  /** Things that move together; places inside count from the given point. */
  moving(x: number, y: number, z: number, build: () => void): Group {
    const group = new Group();
    group.position.set(x, y, z);
    group.userData['moves'] = true;
    const before = this.target;
    before.add(group);
    this.target = group;
    build();
    this.target = before;
    return group;
  }
}

export const write = (pen: Pen, text: string, x: number, z: number, size: number, color = '#fff', weight = 600) => {
  pen.font = `${weight} ${size}px ${FONT}`;
  pen.fillStyle = color;
  pen.fillText(text, x, z);
};
export const roundHole = (x: number, z: number, radius: number): Path => {
  const hole = new Path();
  hole.absarc(x, z, radius, 0, Math.PI * 2, true);
  return hole;
};
