import { ICON_PATHS } from '@shared/icon-paths';
import { blockLook } from './look';
import type { GroupId } from './types';

export interface GroupLook {
  body: string;
  edge: string;
  tile: string;
  mark: string;
  text: string;
  icon: string;
  basic: boolean;
}

const flow = { body: '#2B3154', edge: '#171B33', tile: '#4A5286', mark: '#FFD35C', text: '#FFFFFF' };
const pins = { body: '#C4DCFF', edge: '#2C62D6', tile: '#2C62D6', mark: '#FFFFFF', text: '#14264F' };
const variables = { body: '#FFD3B5', edge: '#BD5410', tile: '#BD5410', mark: '#FFFFFF', text: '#4A2003' };
const functions = { body: '#EBDCCB', edge: '#85593A', tile: '#85593A', mark: '#FFFFFF', text: '#40260F' };
const serial = { body: '#D3DBE8', edge: '#46587A', tile: '#46587A', mark: '#FFFFFF', text: '#1C2740' };

/** In the order of the menu. */
export const GROUPS: Record<GroupId, GroupLook> = {
  structure: { ...flow, icon: 'flag', basic: false },
  pins: { ...pins, icon: 'bulb', basic: true },
  parts: { ...pins, icon: 'chip', basic: true },
  time: {
    body: '#FFE291',
    edge: '#B97F00',
    tile: '#F5B91F',
    mark: '#2B2100',
    text: '#3B2B00',
    icon: 'clock',
    basic: true,
  },
  sound: {
    body: '#FFCDE0',
    edge: '#BF2F72',
    tile: '#BF2F72',
    mark: '#FFFFFF',
    text: '#4A0E2B',
    icon: 'note',
    basic: true,
  },
  melodies: {
    body: '#F6CFF5',
    edge: '#9B2FA8',
    tile: '#9B2FA8',
    mark: '#FFFFFF',
    text: '#3F0F45',
    icon: 'melody',
    basic: true,
  },
  logic: {
    body: '#DDD2FF',
    edge: '#6A48D7',
    tile: '#6A48D7',
    mark: '#FFFFFF',
    text: '#2A1A63',
    icon: 'fork',
    basic: true,
  },
  loops: {
    body: '#C6EFD6',
    edge: '#17794A',
    tile: '#17794A',
    mark: '#FFFFFF',
    text: '#0B3D25',
    icon: 'repeat',
    basic: true,
  },
  variables: { ...variables, icon: 'box', basic: true },
  math: {
    body: '#E4EFB4',
    edge: '#66780F',
    tile: '#66780F',
    mark: '#FFFFFF',
    text: '#333D05',
    icon: 'math',
    basic: true,
  },
  arrays: { ...variables, icon: 'list', basic: false },
  text: { ...serial, icon: 'letters', basic: false },
  functions: { ...functions, icon: 'function', basic: true },
  serial: { ...serial, icon: 'terminal', basic: true },
  advanced: { ...functions, icon: 'gear', basic: false },
  cpp: { ...flow, icon: 'code', basic: false },
};

export const INK = '#1F2438';

/** Colours of the blocks that look like circuit boards. */
export interface BoardColours extends GroupLook {
  /** Copper line under the paint. */
  trace: string;
}
export const GOLD = '#E0AD3A';
export const GOLD_EDGE = '#9A6F10';
export const LIT = '#FFF27A';

const COPPER: Record<GroupId, [edge: string, trace: string]> = {
  structure: ['#141830', '#6C77AD'],
  pins: ['#173C91', '#7FA5F7'],
  parts: ['#173C91', '#7FA5F7'],
  time: ['#A87400', '#C98F06'],
  sound: ['#7F1748', '#EE86B4'],
  melodies: ['#5F1569', '#DB8BE5'],
  logic: ['#43289C', '#AB94F5'],
  loops: ['#0B4D2D', '#5FC394'],
  variables: ['#7D3303', '#F3A067'],
  math: ['#414D05', '#B3C755'],
  arrays: ['#7D3303', '#F3A067'],
  text: ['#2B3853', '#92A5C9'],
  functions: ['#573720', '#C79C7D'],
  serial: ['#2B3853', '#92A5C9'],
  advanced: ['#573720', '#C79C7D'],
  cpp: ['#141830', '#6C77AD'],
};
const FLOW_GROUPS: GroupId[] = ['structure', 'cpp'];
export const BOARDS = Object.fromEntries(
  (Object.entries(GROUPS) as [GroupId, GroupLook][]).map(([id, look]) => {
    const [edge, trace] = COPPER[id];
    const text = id === 'time' ? '#2B2100' : '#FFFFFF';
    return [id, { ...look, body: FLOW_GROUPS.includes(id) ? look.body : look.tile, edge, trace, text, mark: text }];
  }),
) as Record<GroupId, BoardColours>;

/** Colours of a group in the look the user has chosen. */
export const lookOf = (group: GroupId): GroupLook => (blockLook() === 'board' ? BOARDS : GROUPS)[group];

/** Line drawings on a 24 unit grid. */
export const BLOCK_ICONS: Record<string, string> = {
  ...ICON_PATHS,
  pin: 'M12 10.500a3.5 3.5 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM12 10.500V21',
  chip: 'M7 7h10v10H7zM10 3.500V7M14 3.500V7M10 17v3.500M14 17v3.500M3.5 10H7M3.5 14H7M17 10h3.500M17 14h3.5',
  fork: 'M12 21v-8M12 13L6 6M12 13l6-7M6 10V6h4M14 6h4v4',
  melody:
    'M9 17.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM20 15.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM9 17.500V6l11-2v11.500M9 10l11-2',
  math: 'M4 7h6M7 4v6M14 7h6M4 15h6M4 19h6M14 14.500l5.5 5.500M19.500 14.500L14 20',
  list: 'M9 6h11M9 12h11M9 18h11M4.500 6h.1M4.500 12h.1M4.500 18h.1',
  letters: 'M3.500 18L8 6l4.500 12M5 14h6M20 11v7M20 14.500a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  function: 'M16.500 5c-3-1.500-4 .5-4.500 3.500l-1.500 8c-.5 3-2 4-4 3M8 11h7',
  code: 'M9 6l-6 6 6 6M15 6l6 6-6 6',
};
