import { useTranslation } from 'react-i18next';
import { partDef } from '@parts/registry';
import { openLibrary } from '../stores/nav';
import { Button } from '../ui/controls';
import { BookIcon } from '../ui/icons';
import { Sheet } from '../ui/sheet';
import { partName } from './names';
import { PartPicture } from './parts-panel';

/** "What is this for?": two sentences and a small example. */
export function PartHelp({ type, onClose }: { type: string; onClose: () => void }) {
  const { t } = useTranslation();
  return (
    <Sheet
      title={partName(t, type)}
      onClose={onClose}
      actions={
        <>
          <Button
            onClick={() => {
              onClose();
              openLibrary(type);
            }}
          >
            <BookIcon />
            {t('library.read')}
          </Button>
          <Button tone="blue" onClick={onClose}>
            {t('common.ok')}
          </Button>
        </>
      }
    >
      <div className="help">
        <PartPicture part={partDef(type)} size={130} />
        <div>
          <p>{t(`parts.${type}.help`)}</p>
          <p className="help-example">{t(`parts.${type}.example`)}</p>
        </div>
      </div>
    </Sheet>
  );
}
