import { useTranslation } from 'react-i18next';
import { checkName, suggestName } from '@blocks/names';

const MESSAGES = { letters: 'code.nameLetters', reserved: 'code.nameReserved', taken: 'code.nameTaken' } as const;

/** Name of a variable or function. A name C++ refuses comes with a similar one that works. */
export function NameInput({
  value,
  taken,
  onChange,
  onEnter,
}: {
  value: string;
  taken: string[];
  onChange: (value: string) => void;
  onEnter: () => void;
}) {
  const { t } = useTranslation();
  const problem = checkName(value.trim(), taken);
  const suggestion = suggestName(value, taken);
  return (
    <div>
      <label className="field">
        {t('code.name')}
        <input
          value={value}
          maxLength={40}
          autoFocus
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && problem === null) onEnter();
          }}
        />
      </label>
      {problem !== null && problem !== 'empty' && (
        <p className="field-problem" role="alert">
          {t(MESSAGES[problem], { name: suggestion })}
          <button type="button" className="link" onClick={() => onChange(suggestion)}>
            {t('code.useSuggestion')}
          </button>
        </p>
      )}
    </div>
  );
}
