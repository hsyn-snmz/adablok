import { ICON_PATHS } from '@shared/icon-paths';
import type { LibraryGroup } from '../stores/nav';

const SHAPES: Record<LibraryGroup, string> = {
  // A pressing finger, waves of a sensor and a loudspeaker are drawn only here.
  start: ICON_PATHS.flag,
  basic: ICON_PATHS.bulb,
  input:
    'M9.500 13.500V5.800a1.800 1.800 0 0 1 3.600 0V11l4.600 1c1.300.3 2 1.200 1.800 2.500L18.700 20.500h-8L6.500 15.300c-.9-1.300.7-2.700 1.900-1.700z',
  sensor:
    'M12 12v.1M8.500 15.500a5 5 0 0 1 0-7M15.500 8.500a5 5 0 0 1 0 7M5.600 18.400a9 9 0 0 1 0-12.800M18.400 5.600a9 9 0 0 1 0 12.800',
  output: 'M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9a4.300 4.300 0 0 1 0 6M18 6.200a8.300 8.300 0 0 1 0 11.600',
  motion: ICON_PATHS.propeller,
  blocks: ICON_PATHS.blocks,
  words: ICON_PATHS.book,
};

export function GroupIcon({ group }: { group: LibraryGroup }) {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={group === 'sensor' ? 2.4 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={SHAPES[group]} />
    </svg>
  );
}
