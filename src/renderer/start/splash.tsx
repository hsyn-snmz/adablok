import '@fontsource-variable/lexend/wght.css';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/start.css';
import { createRoot } from 'react-dom/client';
import { PartDefs } from '@parts/common/defs';
import { APP_NAME, NAME_HALVES } from '@shared/app-identity';
import { CableArt } from './cable-art';

/**
 * The small round window while the app starts: a dark workshop, sparks run through the cables, and the light of
 * the LED turns the night into day. It loads nothing else, so it is there at once.
 */
createRoot(document.getElementById('root')!).render(
  <div className="splash">
    <PartDefs />
    <i className="day" />
    <CableArt light sparks />
    <h1 aria-label={APP_NAME}>
      {NAME_HALVES.map((half) => (
        <span key={half}>{half}</span>
      ))}
    </h1>
  </div>,
);
