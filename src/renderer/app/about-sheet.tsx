import { useTranslation } from 'react-i18next';
import { DEVELOPER } from '@shared/app-identity';
import { showMessage } from '../stores/message';
import { useSettings } from '../stores/settings';
import { Button } from '../ui/controls';
import { Sheet } from '../ui/sheet';

const COMPONENTS = [
  ['Electron', 'MIT'],
  ['React', 'MIT'],
  ['Blockly', 'Apache 2.0'],
  ['three.js', 'MIT'],
  ['avr8js', 'MIT'],
  ['Zustand, Zod, i18next', 'MIT'],
  ['Lexend, JetBrains Mono', 'OFL 1.1'],
  ['arduino-cli', 'GPL 3.0'],
  ['Servo, Stepper, LiquidCrystal', 'LGPL 2.1'],
  ['hd44780', 'GPL 3.0'],
  ['DHT sensor library', 'MIT'],
  ['Adafruit Unified Sensor', 'Apache 2.0'],
  ['IRremote', 'MIT'],
  ['TM1637', 'LGPL 3.0'],
  ['Adafruit TCS34725', 'BSD'],
  ['Adafruit BusIO', 'MIT'],
  ['Adafruit NeoPixel', 'LGPL 3.0'],
  ['Keypad', 'GPL 3.0'],
] as const;

export function AboutSheet({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const version = useSettings((state) => state.version);
  const copy = async () => {
    await navigator.clipboard.writeText(DEVELOPER.mail);
    showMessage(t('about.addressCopied'));
  };
  return (
    <Sheet
      title={t('settings.versionAndLicences')}
      onClose={onClose}
      actions={
        <Button tone="blue" onClick={onClose}>
          {t('common.ok')}
        </Button>
      }
    >
      <div className="about">
        <p>{t('about.version', { version })}</p>
        <p>{t('about.developer', { name: DEVELOPER.name })}</p>
        <div className="contact">
          <p>
            {t('about.contact')}
            <strong>{DEVELOPER.mail}</strong>
          </p>
          <Button onClick={() => void copy()}>{t('about.copyAddress')}</Button>
        </div>
        <p>{t('about.licence')}</p>
        <ul>
          {COMPONENTS.map(([name, licence]) => (
            <li key={name}>
              <span>{name}</span>
              <span>{licence}</span>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}
