import { useTranslation } from 'react-i18next';
import { lookOf } from '@blocks/palette';
import '@renderer/styles/library.css';
import { GroupIcon } from '@renderer/library/lesson-page';
import { BLOCK_LIST } from './block-list';
import { BLOCKS_PAGE } from './frame';
import type { Texts } from './texts';

/** All groups of blocks on the start page; each leads to its place on the page of the blocks. */
export default function GroupTiles({ text }: { text: Texts['blocks'] }) {
  const { t } = useTranslation();
  return (
    <div className="s-groups">
      {BLOCK_LIST.map(({ group, count }) => (
        <a
          key={group}
          href={`${BLOCKS_PAGE}#${group}`}
          style={{ background: lookOf(group).tile, color: lookOf(group).mark }}
        >
          <GroupIcon group={group} size={44} />
          <strong>{t(`blockGroups.${group}`)}</strong>
          <small>{text.count.replace('{n}', String(count))}</small>
        </a>
      ))}
    </div>
  );
}
