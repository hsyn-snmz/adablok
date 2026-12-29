import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BUILT_IN_TYPES } from '@blocks/declarations';
import type { BlockEditor } from '@blocks/editor';
import { checkName, suggestName } from '@blocks/names';
import { Button, Segmented } from '../ui/controls';
import { Sheet } from '../ui/sheet';
import { NameInput } from './name-input';

const SIMPLE = [
  { value: 'int', key: 'code.typeNumber', first: '0' },
  { value: 'float', key: 'code.typeDecimal', first: '0' },
  { value: 'String', key: 'code.typeText', first: '' },
  { value: 'bool', key: 'code.typeBool', first: 'false' },
] as const;

const validValue = (type: string, value: string): string | null => {
  if (type === 'String' || type === 'bool') return value;
  const number = value.trim().replace(',', '.').replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(number)) return null;
  return type === 'int' && (!/^-?\d+$/.test(number) || Math.abs(Number(number)) > 32767) ? null : number;
};

/** Creates a variable, or changes one when `name` is given. */
export function VariableSheet({ editor, name, onClose }: { editor: BlockEditor; name?: string; onClose: () => void }) {
  const { t } = useTranslation();
  const found = name === undefined ? undefined : editor.find(name);
  const taken = editor.names().filter((item) => item !== name);
  const [draft, setDraft] = useState(name ?? '');
  const [type, setType] = useState(found?.type ?? 'int');
  const [value, setValue] = useState('0');
  const uses = found ? editor.uses(found).length : 0;
  const [asking, setAsking] = useState(false);
  const simple = SIMPLE.some((item) => item.value === type);
  const first = validValue(type, value);
  const ready = checkName(draft.trim(), taken) === null && (found || first !== null);

  const save = () => {
    if (!ready) return;
    if (found) editor.changeVariable(found, draft.trim(), type);
    else editor.createVariable({ name: draft.trim() || suggestName('x', taken), type, value: first! });
    onClose();
  };
  if (asking && found) {
    return (
      <Sheet
        title={t('code.deleteUsed', { name: found.name })}
        onClose={onClose}
        actions={
          <>
            <Button
              onClick={() => {
                editor.setRings(new Map(editor.uses(found).map((block) => [block.id, 'shown'])));
                onClose();
              }}
            >
              {t('code.showUses')}
            </Button>
            <Button onClick={onClose}>{t('common.cancel')}</Button>
            <Button
              tone="red"
              onClick={() => {
                editor.remove(found);
                onClose();
              }}
            >
              {t('common.delete')}
            </Button>
          </>
        }
      >
        <p>{t('code.deleteUsedText', { count: uses })}</p>
      </Sheet>
    );
  }
  return (
    <Sheet
      title={t(found ? 'code.editVariable' : 'code.newVariable')}
      width={520}
      onClose={onClose}
      actions={
        <>
          {found && (
            <Button
              className="push-left"
              onClick={() => {
                if (uses > 0) return setAsking(true);
                editor.remove(found);
                onClose();
              }}
            >
              {t('common.delete')}
            </Button>
          )}
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button tone="blue" disabled={!ready} onClick={save}>
            {t(found ? 'code.save' : 'code.create')}
          </Button>
        </>
      }
    >
      <div className="form">
        <NameInput value={draft} taken={taken} onChange={setDraft} onEnter={save} />
        <div className="field">
          {t('code.type')}
          {simple ? (
            <Segmented
              label={t('code.type')}
              value={type}
              choices={SIMPLE.map((item) => ({ value: item.value as string, label: t(item.key) }))}
              onChange={(next) => {
                setType(next);
                setValue(SIMPLE.find((item) => item.value === next)!.first);
              }}
            />
          ) : (
            <select value={type} onChange={(event) => setType(event.target.value)}>
              {[...new Set([type, ...BUILT_IN_TYPES])].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          )}
        </div>
        {!found &&
          (type === 'bool' ? (
            <div className="field">
              {t('code.firstValue')}
              <Segmented
                label={t('code.firstValue')}
                value={value}
                choices={['true', 'false'].map((item) => ({ value: item, label: t(`blocks.options.bool.${item}`) }))}
                onChange={setValue}
              />
            </div>
          ) : (
            <label className="field">
              {t('code.firstValue')}
              <input
                value={value}
                maxLength={100}
                aria-invalid={first === null}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') save();
                }}
              />
            </label>
          ))}
      </div>
    </Sheet>
  );
}
