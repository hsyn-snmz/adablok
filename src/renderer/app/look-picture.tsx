import type { BlockLook } from '@blocks/look';
import { BOARDS, GOLD, GROUPS } from '@blocks/palette';

const ROWS = [
  { group: 'pins', y: 1, width: 38 },
  { group: 'time', y: 13, width: 30 },
] as const;

/** Two joined blocks as they look with this choice. */
export function LookPicture({ look }: { look: BlockLook }) {
  const colours = look === 'board' ? BOARDS : GROUPS;
  return (
    <svg className="look-picture" width="40" height="26" viewBox="0 0 40 26" aria-hidden="true">
      {ROWS.map(({ group, y, width }) => (
        <g key={group}>
          <rect
            x="1"
            y={y}
            width={width}
            height="12"
            rx="2.5"
            fill={colours[group].body}
            stroke={colours[group].edge}
          />
          {look === 'board' ? (
            <>
              <path d={`M8 ${y}v12`} stroke={BOARDS[group].trace} strokeWidth="2" />
              <rect x="14" y={y + 3} width={width - 18} height="6" rx="1" fill="#262A35" />
            </>
          ) : (
            <>
              <rect x="4" y={y + 2.5} width="7" height="7" rx="2" fill={colours[group].tile} />
              <rect x="14" y={y + 3} width={width - 18} height="6" rx="3" fill="#fff" />
            </>
          )}
        </g>
      ))}
      {look === 'board' && <circle cx="8" cy="13" r="2.5" fill="#3a2a06" stroke={GOLD} strokeWidth="2.5" />}
    </svg>
  );
}
