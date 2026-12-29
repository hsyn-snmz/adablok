import { renderToStaticMarkup } from 'react-dom/server';
import { PartArtView } from '@parts/art-registry';
import { PartDefs } from '@parts/common/defs';
import { partDef } from '@parts/registry';
import type { PartInstance } from '@shared/project-schema';

const pictures = new Map<string, string>();

/** A part as a small image, so blocks can show it without drawing it again each time. */
export function partPicture(type: string, props: PartInstance['props']): string {
  const key = `${type} ${JSON.stringify(props)}`;
  let picture = pictures.get(key);
  if (!picture) {
    const { x, y, width, height } = partDef(type).box;
    const side = Math.max(width, height);
    const markup = renderToStaticMarkup(
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="64"
        height="64"
        viewBox={`${x + width / 2 - side / 2} ${y + height / 2 - side / 2} ${side} ${side}`}
      >
        <PartDefs />
        <PartArtView type={type} props={props} />
      </svg>,
    );
    picture = `data:image/svg+xml,${encodeURIComponent(markup)}`;
    pictures.set(key, picture);
  }
  return picture;
}
