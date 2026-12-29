import { memo, type FC } from 'react';
import type { ArtProps, LiveState, PartArt } from './art-types';

const files = import.meta.glob<{ Art: PartArt }>('./*/art.tsx', { eager: true });
const ARTS = new Map(
  Object.entries(files).map(([path, file]) => [path.split('/')[1]!, memo(file.Art) as FC<ArtProps>]),
);

const NO_STATE: LiveState = {};

/** The drawing of a part around its first leg. */
export function PartArtView({
  type,
  props,
  state = NO_STATE,
}: {
  type: string;
  props: ArtProps['props'];
  state?: LiveState;
}) {
  const Art = ARTS.get(type);
  return Art ? <Art props={props} state={state} /> : null;
}
