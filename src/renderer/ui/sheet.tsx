import { useEffect, useId, useRef, type ReactNode } from 'react';

/** A dialog. The browser keeps the keyboard focus inside and closes it with Esc. */
export function Sheet({
  title,
  onClose,
  actions,
  children,
  width,
}: {
  title: string;
  onClose: () => void;
  actions?: ReactNode;
  children?: ReactNode;
  width?: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby={titleId}
      style={width ? { width } : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <h2 id={titleId}>{title}</h2>
      {children}
      {actions && <div className="sheet-actions">{actions}</div>}
    </dialog>
  );
}
