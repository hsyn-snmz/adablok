import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNav } from '../stores/nav';
import { IconButton } from '../ui/controls';
import { HomeIcon } from '../ui/icons';
import { WindowButtons } from './window-buttons';

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  const { t } = useTranslation();
  const go = useNav((state) => state.go);
  return (
    <header className="page-header drag">
      <IconButton label={t('nav.home')} onClick={() => go('home')}>
        <HomeIcon />
      </IconButton>
      <h1>{title}</h1>
      <span className="space" />
      {children}
      <WindowButtons />
    </header>
  );
}
