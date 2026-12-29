import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BUILT_IN_TYPES, functionState, type Parameter } from '@blocks/declarations';
import type { BlockEditor } from '@blocks/editor';
import { checkName, suggestName } from '@blocks/names';
import { Button, IconButton } from '../ui/controls';
import { PlusIcon, TrashIcon } from '../ui/icons';
import { Sheet } from '../ui/sheet';
import { NameInput } from './name-input';

const TypeSelect = ({ label, value, extra = [], onChange }: SelectProps) => {
  const { t } = useTranslation();
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      {[...extra, ...BUILT_IN_TYPES].map((type) => (
        <option key={type} value={type}>
          {type === 'void' ? t('code.returnsNothing') : type}
        </option>
      ))}
    </select>
  );
};
interface SelectProps {
  label: string;
  value: string;
  extra?: string[];
  onChange: (value: string) => void;
}

/** Creates a function, or changes one when `name` is given. */
export function FunctionSheet({ editor, name, onClose }: { editor: BlockEditor; name?: string; onClose: () => void }) {
  const { t } = useTranslation();
  const found = name === undefined ? undefined : editor.find(name);
  const block = found?.kind === 'function' ? found.block : undefined;
  const start = block && functionState(block);
  const taken = editor.names().filter((item) => item !== name && !start?.params.some((param) => param.name === item));
  const [draft, setDraft] = useState(name ?? '');
  const [returns, setReturns] = useState(start?.returns ?? 'void');
  const [params, setParams] = useState<Parameter[]>(start?.params ?? []);
  const change = (index: number, patch: Partial<Parameter>) =>
    setParams(params.map((param, at) => (at === index ? { ...param, ...patch } : param)));
  const others = (index: number) => params.filter((_, at) => at !== index).map((param) => param.name);
  const ready =
    checkName(draft.trim(), taken) === null &&
    params.every((param, index) => checkName(param.name, [...others(index), draft.trim()]) === null);

  const save = () => {
    if (!ready) return;
    if (block) editor.changeFunction(block, draft.trim(), { returns, params });
    else editor.createFunction(draft.trim(), { returns, params });
    onClose();
  };
  return (
    <Sheet
      title={t(block ? 'code.editFunction' : 'code.newFunction')}
      width={520}
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button tone="blue" disabled={!ready} onClick={save}>
            {t(block ? 'code.save' : 'code.create')}
          </Button>
        </>
      }
    >
      <div className="form">
        <NameInput value={draft} taken={taken} onChange={setDraft} onEnter={save} />
        <div className="field">
          {t('code.parameters')}
          <small>{t('code.parametersText')}</small>
          {params.map((param, index) => (
            <div key={index} className="param-row">
              <TypeSelect label={t('code.type')} value={param.type} onChange={(type) => change(index, { type })} />
              <input
                aria-label={t('code.name')}
                aria-invalid={checkName(param.name, [...others(index), draft.trim()]) !== null}
                value={param.name}
                maxLength={40}
                spellCheck={false}
                onChange={(event) => change(index, { name: event.target.value })}
                onBlur={() => change(index, { name: suggestName(param.name, [...others(index), draft.trim()]) })}
              />
              <IconButton
                kind="plain"
                label={t('code.removeParameter', { name: param.name })}
                onClick={() => setParams(params.filter((_, at) => at !== index))}
              >
                <TrashIcon />
              </IconButton>
            </div>
          ))}
          {params.length < 6 && (
            <Button
              className="add"
              onClick={() =>
                setParams([...params, { type: 'int', name: suggestName('n', [...others(-1), draft.trim(), ...taken]) }])
              }
            >
              <PlusIcon size={18} />
              {t('code.addParameter')}
            </Button>
          )}
        </div>
        <div className="field">
          {t('code.returns')}
          <TypeSelect label={t('code.returns')} value={returns} extra={['void']} onChange={setReturns} />
        </div>
      </div>
    </Sheet>
  );
}
