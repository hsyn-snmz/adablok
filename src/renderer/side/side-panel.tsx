import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useCircuitUi } from '../stores/circuit';
import { IconButton, Segmented } from '../ui/controls';
import { PanelIcon } from '../ui/icons';

export type SideTab = 'pins' | 'cpp';

/** The panel on the right of the circuit and the code: the pins of the board or the C++ code. */
export function SidePanel({
  tab,
  onTab,
  pins,
  cpp,
}: {
  tab: SideTab;
  onTab: (tab: SideTab) => void;
  pins: ReactNode;
  cpp: ReactNode;
}) {
  const { t } = useTranslation();
  const open = useCircuitUi((state) => state.sideOpen);
  const show = (sideOpen: boolean) => useCircuitUi.setState({ sideOpen });
  if (!open)
    return (
      <span className="side-closed">
        <IconButton label={t('circuit.showSide')} onClick={() => show(true)}>
          <PanelIcon />
        </IconButton>
      </span>
    );
  return (
    <aside className={`side-panel ${tab}`}>
      <header>
        <Segmented
          label={t('circuit.side')}
          value={tab}
          choices={[
            { value: 'pins', label: t('circuit.pins') },
            { value: 'cpp', label: t('code.cpp') },
          ]}
          onChange={onTab}
        />
        <IconButton kind="plain" label={t('circuit.hideSide')} onClick={() => show(false)}>
          <PanelIcon />
        </IconButton>
      </header>
      {tab === 'pins' ? pins : cpp}
    </aside>
  );
}
