import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '../ui/controls';
import { CloseIcon, MaximizeIcon, MinimizeIcon, RestoreIcon } from '../ui/icons';

/** Our own minimize, maximize and close buttons; the window has no system title bar. */
export function WindowButtons() {
  const { t } = useTranslation();
  const [maximized, setMaximized] = useState(false);
  useEffect(() => {
    void window.api.window.isMaximized().then(setMaximized);
    return window.api.window.onMaximizedChange(setMaximized);
  }, []);
  return (
    <div className="window-buttons">
      <IconButton kind="window" label={t('window.minimize')} onClick={() => void window.api.window.minimize()}>
        <MinimizeIcon size={16} />
      </IconButton>
      <IconButton
        kind="window"
        label={maximized ? t('window.restore') : t('window.maximize')}
        onClick={() => void window.api.window.toggleMaximize()}
      >
        {maximized ? <RestoreIcon size={16} /> : <MaximizeIcon size={16} />}
      </IconButton>
      <IconButton kind="window" label={t('window.close')} onClick={() => void window.api.window.close()}>
        <CloseIcon size={16} />
      </IconButton>
    </div>
  );
}
