import type { ReactNode } from 'react';

/** Another one every day, the same one all day long. */
export function ofToday<T>(items: readonly T[]): T | undefined {
  const now = new Date();
  const day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000);
  return items[day % items.length];
}

/** The large card above a list. */
export function Featured({
  kicker,
  title,
  text,
  action,
  picture,
  onOpen,
}: {
  kicker: string;
  title: string;
  text: string;
  action: string;
  picture: ReactNode;
  onOpen: () => void;
}) {
  return (
    <button type="button" className="featured" onClick={onOpen}>
      <span className="words">
        <small>{kicker}</small>
        <strong>{title}</strong>
        <span className="text">{text}</span>
        <span className="button blue">{action}</span>
      </span>
      <span className="picture">{picture}</span>
    </button>
  );
}
