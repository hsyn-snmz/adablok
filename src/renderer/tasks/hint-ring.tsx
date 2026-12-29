import { useEffect, useRef } from 'react';
import { useTask } from '../stores/task';

/** How long the ring stays when nothing is clicked. */
const SHOWN = 8000;
const MARGIN = 6;

/** A shining ring around the place a hint talks about. It follows the element while the page moves. */
export function HintRing() {
  const selector = useTask((state) => state.ring);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!selector) return;
    let frame = 0;
    let scrolled = false;
    const end = () => useTask.setState({ ring: null });
    const follow = () => {
      const target = document.querySelector(selector);
      const element = ring.current;
      if (element) {
        element.hidden = !target;
        if (target) {
          if (!scrolled) target.scrollIntoView({ block: 'nearest' });
          scrolled = true;
          const box = target.getBoundingClientRect();
          element.style.transform = `translate(${box.x - MARGIN}px, ${box.y - MARGIN}px)`;
          element.style.width = `${box.width + 2 * MARGIN}px`;
          element.style.height = `${box.height + 2 * MARGIN}px`;
        }
      }
      frame = requestAnimationFrame(follow);
    };
    follow();
    const timer = setTimeout(end, SHOWN);
    window.addEventListener('pointerdown', end, true);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener('pointerdown', end, true);
    };
  }, [selector]);
  return selector ? <div ref={ring} className="hint-ring" hidden aria-hidden="true" /> : null;
}
