import { useMessage } from '../stores/message';

/** As a popover it also lies above an open dialog, not blurred behind it. */
const show = (element: HTMLElement | null) => element?.showPopover();

export function Toast() {
  const text = useMessage((state) => state.text);
  return (
    <div role="status">
      {text && (
        <div key={text} ref={show} popover="manual" className="toast">
          {text}
        </div>
      )}
    </div>
  );
}
