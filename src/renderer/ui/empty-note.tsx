import { useTranslation } from 'react-i18next';
import { Button } from './controls';

/** Shown when a search finds nothing: says so and leads back to the whole list. */
export function EmptyNote({ text, onClear }: { text: string; onClear: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="empty-note">
      <svg width="104" height="84" viewBox="0 0 104 84" aria-hidden="true">
        <rect x="2" y="10" width="76" height="64" rx="12" fill="#fff" stroke="#c4d3ea" strokeWidth="3" />
        {[24, 40, 56].flatMap((x) =>
          [28, 42, 56].map((y) => <circle key={`${x} ${y}`} cx={x} cy={y} r="3" fill="#c4d3ea" />),
        )}
        <circle cx="70" cy="42" r="19" fill="#eaf3ff" fillOpacity=".9" stroke="#1b2036" strokeWidth="5" />
        <path d="M84 57l14 15" stroke="#1b2036" strokeWidth="8" strokeLinecap="round" />
      </svg>
      <p>{text}</p>
      <Button onClick={onClear}>{t('common.clearSearch')}</Button>
    </div>
  );
}
