import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import type { ThreeViewProps } from './view';

const load = () => import('./view');
const View = lazy(load);
/** Loads the code before the click, when the mouse is already on its way. */
export const prepareView = (): void => void load().catch(() => {});

export function Opening() {
  const { t } = useTranslation();
  return (
    <p className="three-opening" role="status">
      <i className="spinner" />
      {t('three.opening')}
    </p>
  );
}
/** three.js is large, so it is only loaded when somebody opens the 3D view. */
export function ThreeView(props: ThreeViewProps) {
  return (
    <Suspense fallback={<Opening />}>
      <View {...props} />
    </Suspense>
  );
}
