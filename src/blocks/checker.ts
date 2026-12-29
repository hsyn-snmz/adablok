import * as Blockly from 'blockly/core';
import { definition } from './definitions';

type Place = 'global' | 'command' | 'struct' | null;

/** Which kind of blocks belongs below or into a connection. */
function placeOf(superior: Blockly.Connection): Place {
  const block = superior.getSourceBlock();
  let step: Blockly.Block | null = block;
  let connection: Blockly.Connection | null = superior;
  while (step) {
    const opening = step.inputList.some((input) => input.connection === connection);
    if (opening) {
      if (step.type === 'struct') return 'struct';
      if (step.type === 'globals') return 'global';
      return 'command';
    }
    connection = step.previousConnection?.targetConnection ?? null;
    step = connection?.getSourceBlock() ?? null;
  }
  const shape = definition(block.type)?.shape;
  return shape === 'global' ? 'global' : shape === 'command' ? 'command' : null;
}

function fits(block: Blockly.Block, place: Place): boolean {
  const shape = definition(block.type)?.shape;
  if (place === 'struct') return ['var_create', 'array_empty', 'comment'].includes(block.type);
  if (place === null || shape === 'both') return true;
  return shape === place;
}

/** Keeps commands out of the global area and definitions out of the program. */
export class PlaceChecker extends Blockly.ConnectionChecker {
  override doTypeChecks(a: Blockly.Connection, b: Blockly.Connection): boolean {
    if (!super.doTypeChecks(a, b)) return false;
    const [superior, inferior] = a.isSuperior() ? [a, b] : [b, a];
    if (superior.type !== Blockly.ConnectionType.NEXT_STATEMENT) return true;
    const place = placeOf(superior);
    for (let block: Blockly.Block | null = inferior.getSourceBlock(); block; block = block.getNextBlock())
      if (!fits(block, place)) return false;
    return true;
  }
}
