import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './controls';
import { Sheet } from './sheet';

/** Asks for the name of a project. */
export function NameSheet({
  title,
  text,
  name,
  action,
  onName,
  onClose,
}: {
  title: string;
  text?: string;
  name: string;
  action: string;
  onName: (name: string) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(name);
  const finish = () => {
    if (draft.trim() === '') return;
    onClose();
    onName(draft.trim());
  };
  return (
    <Sheet
      title={title}
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button tone="blue" disabled={draft.trim() === ''} onClick={finish}>
            {action}
          </Button>
        </>
      }
    >
      <div className="form">
        {text && <p>{text}</p>}
        <label className="field">
          {t('project.name')}
          <input
            value={draft}
            maxLength={80}
            autoFocus
            onFocus={(event) => event.target.select()}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') finish();
            }}
          />
        </label>
      </div>
    </Sheet>
  );
}
