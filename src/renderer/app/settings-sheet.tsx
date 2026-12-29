import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { languages } from '../i18n';
import { installDriver, useBoard } from '../stores/board';
import { useNav } from '../stores/nav';
import { useSettings } from '../stores/settings';
import { Button, Segmented, Switch } from '../ui/controls';
import { PlayIcon, UsbIcon } from '../ui/icons';
import { Sheet } from '../ui/sheet';
import { AboutSheet } from './about-sheet';
import { LookPicture } from './look-picture';

export function SettingsSheet() {
  const { t } = useTranslation();
  const { settings, update } = useSettings();
  const close = () => useNav.getState().showSettings(false);
  const installing = useBoard((state) => state.installing);
  const [about, setAbout] = useState(false);
  if (about) return <AboutSheet onClose={() => setAbout(false)} />;
  return (
    <Sheet
      title={t('settings.title')}
      onClose={close}
      actions={
        <Button tone="blue" onClick={close}>
          {t('common.ok')}
        </Button>
      }
    >
      <div className="settings-list">
        <div>
          {t('settings.language')}
          <select
            aria-label={t('settings.language')}
            value={settings.language ?? 'en'}
            onChange={(event) => void update({ language: event.target.value })}
          >
            {languages.map(({ code, name }) => (
              <option key={code} value={code} lang={code}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div>
          {t('settings.blocks')}
          <Segmented
            label={t('settings.blocks')}
            value={settings.blockView}
            choices={[
              { value: 'basic', label: t('blockView.basic') },
              { value: 'all', label: t('blockView.all') },
            ]}
            onChange={(blockView) => void update({ blockView })}
          />
        </div>
        <div>
          {t('settings.look')}
          <Segmented
            label={t('settings.look')}
            value={settings.blockLook}
            choices={[
              {
                value: 'colour',
                label: (
                  <>
                    <LookPicture look="colour" />
                    {t('settings.colour')}
                  </>
                ),
              },
              {
                value: 'board',
                label: (
                  <>
                    <LookPicture look="board" />
                    {t('settings.board')}
                  </>
                ),
              },
            ]}
            onChange={(blockLook) => void update({ blockLook })}
          />
        </div>
        <div>
          {t('settings.size')}
          <Segmented
            label={t('settings.size')}
            value={settings.size}
            choices={[
              { value: 'normal', label: t('settings.normal') },
              { value: 'large', label: t('settings.large') },
            ]}
            onChange={(size) => void update({ size })}
          />
        </div>
        <div>
          {t('settings.sound')}
          <Switch label={t('settings.sound')} checked={settings.sound} onChange={(sound) => void update({ sound })} />
        </div>
        <div>
          {t('settings.intro')}
          <Button onClick={() => void window.api.app.showIntro()}>
            <PlayIcon size={18} />
            {t('settings.watch')}
          </Button>
        </div>
        <div>
          {t('settings.driver')}
          <Button disabled={installing} onClick={() => void installDriver()}>
            <UsbIcon size={18} />
            {t(installing ? 'driver.working' : 'settings.install')}
          </Button>
        </div>
        <div>
          {t('settings.about')}
          <Button onClick={() => setAbout(true)}>{t('settings.versionAndLicences')}</Button>
        </div>
      </div>
    </Sheet>
  );
}
