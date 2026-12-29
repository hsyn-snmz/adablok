import * as Blockly from 'blockly/core';
import { FONT } from '../fields/base';
import { blockLook, type BlockLook } from '../look';
import { BOARDS, GROUPS, type GroupLook } from '../palette';
import { BoardRenderer } from './board';
import { Renderer } from './shapes';

export type { PathObject, Ring } from './shapes';

const NAMES: Record<BlockLook, string> = { colour: 'smart', board: 'board' };

function makeTheme(name: string, looks: Record<string, GroupLook>): Blockly.Theme {
  return Blockly.Theme.defineTheme(name, {
    name,
    base: Blockly.Themes.Zelos,
    blockStyles: Object.fromEntries(
      Object.entries(looks).map(([id, look]) => [
        id,
        { colourPrimary: look.body, colourSecondary: look.body, colourTertiary: look.edge, hat: '' },
      ]),
    ),
    // Blockly wants points: 12.75 pt are 17 px.
    fontStyle: { family: FONT, weight: '600', size: 12.75 },
    componentStyles: {
      workspaceBackgroundColour: 'transparent',
      flyoutBackgroundColour: '#ffffff',
      flyoutOpacity: 1,
      scrollbarColour: '#1B2036',
      scrollbarOpacity: 0.22,
      insertionMarkerColour: '#1B2036',
      insertionMarkerOpacity: 0.25,
    },
  });
}

let themes: Record<BlockLook, Blockly.Theme> | null = null;
/** Renderer and colours of the look the user has chosen. */
export function blockDrawing(): { renderer: string; theme: Blockly.Theme } {
  if (!themes) {
    Blockly.blockRendering.register(NAMES.colour, Renderer);
    Blockly.blockRendering.register(NAMES.board, BoardRenderer);
    themes = { colour: makeTheme(NAMES.colour, GROUPS), board: makeTheme(NAMES.board, BOARDS) };
  }
  return { renderer: NAMES[blockLook()], theme: themes[blockLook()] };
}
