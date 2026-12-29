import { useTranslation } from 'react-i18next';
import { FitIcon, MinusIcon, PlusIcon } from '../ui/icons';

export function ZoomBar({ zoom, onZoom, onFit }: { zoom: number; onZoom: (zoom: number) => void; onFit: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="zoom-bar">
      <button type="button" aria-label={t('zoom.out')} title={t('zoom.out')} onClick={() => onZoom(zoom / 1.2)}>
        <MinusIcon />
      </button>
      <button type="button" title={t('zoom.reset')} onClick={() => onZoom(1)}>
        {t('zoom.percent', { percent: Math.round(zoom * 100) })}
      </button>
      <button type="button" aria-label={t('zoom.in')} title={t('zoom.in')} onClick={() => onZoom(zoom * 1.2)}>
        <PlusIcon />
      </button>
      <button type="button" aria-label={t('zoom.fit')} title={t('zoom.fit')} onClick={onFit}>
        <FitIcon size={18} />
      </button>
    </div>
  );
}
