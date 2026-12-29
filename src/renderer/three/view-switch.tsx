import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useThree } from '../stores/three';
import { putVoltmeterAway } from '../stores/voltmeter';
import { Segmented } from '../ui/controls';
import { CubeIcon, FlatIcon } from '../ui/icons';
import { prepareView } from './lazy-view';

const Label = ({ icon, text }: { icon: ReactNode; text: string }) => (
  <>
    {icon}
    {text}
  </>
);

/** The circuit as a drawing or in 3D. */
export function ViewSwitch() {
  const { t } = useTranslation();
  const on = useThree((state) => state.on);
  return (
    <div className="view-switch" onPointerEnter={prepareView}>
      <Segmented
        label={t('three.view')}
        value={on ? '3d' : '2d'}
        choices={[
          { value: '2d', label: <Label icon={<FlatIcon />} text="2D" /> },
          { value: '3d', label: <Label icon={<CubeIcon />} text="3D" /> },
        ]}
        onChange={(view) => {
          if (view === '3d') putVoltmeterAway();
          useThree.setState({ on: view === '3d' });
        }}
      />
    </div>
  );
}
