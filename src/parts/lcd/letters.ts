/**
 * Dot patterns of the letters from space to `~`, five columns each, lowest bit on top.
 * The display has the yen sign and an arrow in the places of `\` and `~`.
 */
const COLUMNS =
  '0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649552250 0005030000 001C224100 0041221C00 ' +
  '14083E0814 08083E0808 0050300000 0808080808 0060600000 2010080402 3E5149453E 00427F4000 4261514946 2141454B31 ' +
  '1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 0036360000 0056360000 0814224100 1414141414 ' +
  '0041221408 0201510906 324979413E 7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A ' +
  '7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E ' +
  '7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543 007F414100 ' +
  '15167C1615 0041417F00 0402010204 4040404040 0001020400 2054545478 7F48444438 3844444420 384444487F 3854545418 ' +
  '087E090102 0C5252523E 7F08040478 00447D4000 2040443D00 7F10284400 00417F4000 7C04180478 7C08040478 3844444438 ' +
  '7C14141408 081414187C 7C08040408 4854545420 043F444020 3C4040207C 1C2040201C 3C4030403C 4428102844 0C5050503C ' +
  '4464544C44 0008364100 00007F0000 0041360800 08082A1C08';

const LETTERS = COLUMNS.split(' ').map((text) => text.match(/../g)!.map((pair) => parseInt(pair, 16)));
/** A few signs that the display has in other places. */
const OTHERS: Record<number, number[]> = {
  0xdf: [0x07, 0x05, 0x07, 0, 0],
  0xe1: [0x20, 0x55, 0x54, 0x55, 0x78],
  0xef: [0x38, 0x45, 0x44, 0x45, 0x38],
  0xf5: [0x3c, 0x41, 0x40, 0x21, 0x7c],
};
const FULL = [0xff, 0xff, 0xff, 0xff, 0xff];
/** Letters of the display that are not drawn here, such as Japanese ones. */
const UNKNOWN = [0x7f, 0x41, 0x41, 0x41, 0x7f];

/** Eight rows of five dots for one of the shapes a program makes itself. */
function ownShape(shapes: readonly number[], index: number): number[] {
  return Array.from({ length: 5 }, (_, column) =>
    Array.from({ length: 8 }, (_, row) => (((shapes[index * 8 + row] ?? 0) >> (4 - column)) & 1) << row).reduce(
      (sum, bit) => sum | bit,
      0,
    ),
  );
}

export function columnsOf(code: number, shapes: readonly number[]): readonly number[] {
  if (code < 16) return ownShape(shapes, code & 7);
  if (code === 0xff) return FULL;
  return (
    LETTERS[code - 0x20] ?? OTHERS[code] ?? (code < 0x20 || (code > 0x7f && code < 0xa1) ? [0, 0, 0, 0, 0] : UNKNOWN)
  );
}
