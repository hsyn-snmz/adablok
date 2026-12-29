import { useId, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { SearchIcon } from './icons';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  tone = 'white',
  large = false,
  className = '',
  ...rest
}: ButtonProps & { tone?: 'white' | 'blue' | 'green' | 'yellow' | 'red'; large?: boolean }) {
  return <button type="button" className={`button ${tone} ${large ? 'large' : ''} ${className}`} {...rest} />;
}

/** A round button with only an icon. The label is read aloud and shown as a hint. */
export function IconButton({
  label,
  kind = '',
  className = '',
  ...rest
}: ButtonProps & { label: string; kind?: '' | 'window' | 'plain' }) {
  return (
    <button type="button" className={`icon-button ${kind} ${className}`} aria-label={label} title={label} {...rest} />
  );
}

export interface Choice<T extends string> {
  value: T;
  label: ReactNode;
}

export function Segmented<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string;
  value: T;
  choices: Choice<T>[];
  onChange: (value: T) => void;
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = choices.findIndex((choice) => choice.value === value);
    const next = (index + step + choices.length) % choices.length;
    onChange(choices[next]!.value);
    (event.currentTarget.children[next] as HTMLElement).focus();
  };
  return (
    <div className="segmented" role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          role="radio"
          aria-checked={choice.value === value}
          tabIndex={choice.value === value ? 0 : -1}
          onClick={() => onChange(choice.value)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      className="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    />
  );
}

export function SearchBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <label className="search no-drag" htmlFor={id}>
      <SearchIcon size={18} />
      <input
        id={id}
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

/** A row of short lines, one per step. */
export function StepLine({ done, total }: { done: number; total: number }) {
  return (
    <span className="steps" aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={index < done ? 'done' : ''} />
      ))}
    </span>
  );
}
