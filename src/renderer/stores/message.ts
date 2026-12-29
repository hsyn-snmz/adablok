import { create } from 'zustand';

/** A short message at the bottom of the window that goes away by itself. */
export const useMessage = create<{ text: string | null }>(() => ({ text: null }));

let timer: ReturnType<typeof setTimeout> | undefined;
export function showMessage(text: string): void {
  clearTimeout(timer);
  useMessage.setState({ text });
  timer = setTimeout(() => useMessage.setState({ text: null }), 4500);
}
