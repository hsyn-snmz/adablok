import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import fontFile from '@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2?url';
import { partBox, type Point } from '@shared/circuit/geometry';
import { allWirePoints } from '@shared/circuit/routes';
import type { Circuit } from '@shared/project-schema';
import { CircuitPicture } from './circuit-picture';
import { PinChips } from './pin-chips';
import { unionBox } from './viewport';

const MARGIN = 40;
/** Room for the pin numbers beside a board. */
const CHIP_ROOM = 90;
/** Pixels per circuit unit, and the longest side a picture may have. */
const SHARPNESS = 2;
const LONGEST = 6000;

const dataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('The font could not be read'));
    reader.readAsDataURL(blob);
  });

/** Everything that is drawn: parts, wires and pin numbers. */
function frameOf(circuit: Circuit) {
  const around = ({ x, y }: Point) => ({ x: x - 8, y: y - 8, width: 16, height: 16 });
  const box = unionBox([
    ...circuit.parts.map(partBox),
    ...circuit.parts
      .filter((part) => circuit.wires.some(({ from, to }) => from.part === part.id || to.part === part.id))
      .map(partBox)
      .map(({ x, y, width, height }) => ({
        x,
        y: y - CHIP_ROOM + MARGIN,
        width,
        height: height + 2 * (CHIP_ROOM - MARGIN),
      })),
    ...[...allWirePoints(circuit).values()].flat().map(around),
  ]);
  return {
    x: box.x - MARGIN,
    y: box.y - MARGIN,
    width: box.width + 2 * MARGIN,
    height: box.height + 2 * MARGIN,
  };
}

/** Draws the whole circuit as a PNG file, whatever part of it is on the screen. */
export async function circuitPng(circuit: Circuit): Promise<Uint8Array> {
  const { x, y, width, height } = frameOf(circuit);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const root = createRoot(svg);
  flushSync(() =>
    root.render(
      <g fontFamily="'Lexend Variable', sans-serif">
        <rect x={x} y={y} width={width} height={height} fill="#fff" />
        <CircuitPicture circuit={circuit} />
        <PinChips circuit={circuit} />
      </g>,
    ),
  );
  const scale = Math.min(SHARPNESS, LONGEST / Math.max(width, height));
  const size = { width: Math.round(width * scale), height: Math.round(height * scale) };
  svg.setAttribute('viewBox', `${x} ${y} ${width} ${height}`);
  svg.setAttribute('width', String(size.width));
  svg.setAttribute('height', String(size.height));
  // A picture stands alone, so the colours and the font of the page go along with it.
  const font = await dataUrl(await (await fetch(fontFile)).blob());
  const style = document.createElementNS(svg.namespaceURI, 'style');
  style.textContent = `@font-face{font-family:'Lexend Variable';font-weight:100 900;src:url(${font})}`;
  svg.prepend(style, document.getElementById('art-bbd')!.closest('defs')!.cloneNode(true));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    Object.assign(canvas, size);
    canvas.getContext('2d')!.drawImage(image, 0, 0, size.width, size.height);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('The picture could not be made');
    return new Uint8Array(await png.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
    root.unmount();
  }
}
