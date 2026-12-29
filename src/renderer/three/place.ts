import { Box3, Group, Mesh, type Object3D } from 'three';
import { BREADBOARD_TOP, LEG_LENGTH, WIRE_RADIUS } from '@parts/common/heights';
import { Kit, type BuildModel, type PartModel, type Stock, type WireEndShape } from '@parts/common/kit';
import { partDef, propsOf } from '@parts/registry';
import { overlaps, partBox, seatedLegs } from '@shared/circuit/geometry';
import type { Circuit, PartInstance } from '@shared/project-schema';

const files = import.meta.glob<{ model: BuildModel }>('../../parts/*/model.ts', { eager: true });
export const MODELS: ReadonlyMap<string, BuildModel> = new Map(
  Object.entries(files).map(([path, file]) => [path.split('/').at(-2)!, file.model]),
);

/** A box that wires cannot go through. */
export interface Solid {
  part: string;
  box: Box3;
}
/** Where a wire ends: `foot` is a leg right at the ground of its part. */
export interface PlacedEnd {
  kind: WireEndShape['kind'] | 'foot';
  y: number;
}
export interface PlacedPart {
  part: PartInstance;
  model: PartModel;
  root: Group;
  /** Plugged in and upright, like a sensor in a breadboard. */
  stands: boolean;
  /** Height of the ground it stands on. */
  ground: number;
}

/** The settings change the shape of a part; the controls of the simulation do not. */
export function settingsOf(part: PartInstance): string {
  const props = propsOf(part);
  return JSON.stringify((partDef(part.type).settings ?? []).map(({ id }) => props[id]));
}

const moves = (object: Object3D | null): boolean =>
  object !== null && (object.userData['moves'] === true || moves(object.parent));

export function placeParts(circuit: Circuit, stock: Stock): PlacedPart[] {
  const seated = new Set([...seatedLegs(circuit).keys()].map((leg) => leg.slice(0, leg.indexOf(':'))));
  const breadboards = circuit.parts.filter((part) => part.type === 'breadboard').map(partBox);
  return circuit.parts.map((part) => {
    const kit = new Kit(stock, `${part.type} ${settingsOf(part)}`);
    const model = MODELS.get(part.type)!(kit, propsOf(part));
    const end = typeof model.end === 'function' ? model.end('') : model.end;
    const plugged = seated.has(part.id);
    const stands = plugged && end.kind === 'pin';
    const onBreadboard =
      plugged || (part.type !== 'breadboard' && breadboards.some((board) => overlaps(board, partBox(part))));
    const ground = (onBreadboard ? BREADBOARD_TOP : 0) + (end.kind === 'leg' && !plugged ? LEG_LENGTH : 0);
    const root = new Group();
    root.position.set(part.x, ground, part.y);
    root.rotation.y = (-part.rotation * Math.PI) / 180;
    if (stands) {
      // Lying parts are drawn as seen from above; plugged in, their upper side looks to the front.
      kit.group.rotation.x = Math.PI / 2;
      kit.group.position.z = -end.y;
    }
    root.add(kit.group);
    root.updateMatrixWorld(true);
    return { part, model, root, stands, ground };
  });
}

export function endAt({ model, stands, ground }: PlacedPart, pin: string): PlacedEnd {
  const { kind, y } = typeof model.end === 'function' ? model.end(pin) : model.end;
  if (stands || kind === 'leg') return { kind: 'foot', y: ground + WIRE_RADIUS };
  return { kind, y: ground + y };
}

/** The boxes around the bodies of the parts, without anything that moves. */
export function solidsOf(placed: PlacedPart[]): Solid[] {
  return placed.flatMap(({ part, root, stands, ground }) => {
    const solids: Solid[] = [];
    root.traverse((object) => {
      if (!(object instanceof Mesh) || !object.userData['solid'] || moves(object)) return;
      object.geometry.computeBoundingBox();
      const box = (object.geometry.boundingBox as Box3).clone().applyMatrix4(object.matrixWorld);
      // Nothing goes below a part that lies on the ground.
      if (!stands) box.min.y = Math.min(box.min.y, ground);
      solids.push({ part: part.id, box });
    });
    return solids;
  });
}
