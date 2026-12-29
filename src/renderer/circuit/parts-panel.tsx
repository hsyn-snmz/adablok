import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { PartArtView } from '@parts/art-registry';
import { defaultProps, PARTS } from '@parts/registry';
import type { PartDef, PartGroup } from '@parts/types';
import { waits } from '@parts/waiting';
import { searchText } from '@shared/search-text';
import { useCircuitUi } from '../stores/circuit';
import { IconButton, SearchBox } from '../ui/controls';
import { EmptyNote } from '../ui/empty-note';
import { PartsIcon } from '../ui/icons';
import { partName } from './names';

const GROUPS: PartGroup[] = ['basic', 'display', 'sound', 'analog', 'sensor', 'motion'];

export function PartPicture({ part, size = 92 }: { part: PartDef; size?: number }) {
  const { x, y, width, height } = part.box;
  // Small parts stay small next to big ones, but everything fits into the card.
  const side = Math.max(width, height / 0.78, 150);
  return (
    <svg
      width={size}
      height={size * 0.78}
      viewBox={`${x + width / 2 - side / 2} ${y + height / 2 - (side * 0.78) / 2} ${side} ${side * 0.78}`}
      aria-hidden="true"
    >
      <PartArtView type={part.id} props={defaultProps(part.id)} />
    </svg>
  );
}

function PartCard({ part, onAdd }: { part: PartDef; onAdd: (type: string) => void }) {
  const { t } = useTranslation();
  const name = partName(t, part.id);
  const long = name.length > 24 || name.split(/[\s-]/).some((word) => word.length > 10);
  const dragged = useRef(false);
  const start = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    const { clientX, clientY } = event;
    dragged.current = false;
    const move = (next: globalThis.PointerEvent) => {
      if (!dragged.current && Math.hypot(next.clientX - clientX, next.clientY - clientY) < 5) return;
      dragged.current = true;
      useCircuitUi.setState({ incoming: { type: part.id, x: next.clientX, y: next.clientY } });
    };
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };
  return (
    <button
      type="button"
      className="part-card"
      data-part-type={part.id}
      onPointerDown={start}
      onClick={() => {
        if (!dragged.current) onAdd(part.id);
      }}
    >
      <PartPicture part={part} />
      <span className={long ? 'long' : undefined}>{name}</span>
    </button>
  );
}

export function PartsPanel({ onAdd }: { onAdd: (type: string) => void }) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const open = useCircuitUi((state) => state.partGroup);
  const shown = useCircuitUi((state) => state.partsOpen);
  const wanted = searchText(query.trim(), i18n.language);

  // Parts are found by their name in every language.
  const names = useMemo(() => {
    const languages = Object.keys(i18n.options.resources ?? {});
    return new Map(
      [...PARTS.keys()].map((type) => [
        type,
        languages.map((lng) => searchText(i18n.getFixedT(lng)(`parts.${type}.name`), lng)).join('\n'),
      ]),
    );
  }, [i18n]);
  const found = [...PARTS.values()].filter(
    (part) => part.group !== 'board' && !waits(part.id) && names.get(part.id)!.includes(wanted),
  );

  const cards = (parts: PartDef[]) => (
    <div className="part-cards">
      {parts.map((part) => (
        <PartCard key={part.id} part={part} onAdd={onAdd} />
      ))}
    </div>
  );
  if (!shown)
    return (
      <span className="parts-closed">
        <IconButton label={t('circuit.showParts')} onClick={() => useCircuitUi.setState({ partsOpen: true })}>
          <PartsIcon />
        </IconButton>
      </span>
    );
  return (
    <aside className="parts-panel">
      <header>
        <SearchBox label={t('circuit.searchParts')} value={query} onChange={setQuery} />
        <IconButton
          kind="plain"
          label={t('circuit.hideParts')}
          onClick={() => useCircuitUi.setState({ partsOpen: false })}
        >
          <PartsIcon />
        </IconButton>
      </header>
      <div className="part-groups" role="group" aria-label={t('circuit.partGroups')}>
        {GROUPS.map((group) => (
          <button
            key={group}
            type="button"
            className="part-group"
            title={t(`partGroups.${group}`)}
            aria-pressed={!wanted && open === group}
            onClick={() => {
              setQuery('');
              useCircuitUi.setState({ partGroup: group });
            }}
          >
            {t(`partGroupsShort.${group}`)}
          </button>
        ))}
      </div>
      <div className="parts-scroll">
        {wanted ? (
          found.length > 0 ? (
            cards(found)
          ) : (
            <EmptyNote text={t('circuit.noParts')} onClear={() => setQuery('')} />
          )
        ) : (
          cards(found.filter((part) => part.group === open))
        )}
      </div>
    </aside>
  );
}
