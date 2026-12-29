import '@fontsource-variable/lexend/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/ui.css';
import '../styles/project.css';
import '../styles/code.css';
import '../styles/start.css';
import i18n from 'i18next';
import { createRoot } from 'react-dom/client';
import { setEnvironment } from '@blocks/environment';
import { useSettings } from '../stores/settings';
import { partPicture } from '../code/part-picture';
import { Intro } from './intro-page';
import { LESSON } from './lesson';

await useSettings.getState().load();
const applyLanguage = () => setEnvironment({ t: (key, params) => i18n.t(key, params ?? {}), language: i18n.language });
applyLanguage();
i18n.on('languageChanged', applyLanguage);
setEnvironment({
  partPicture: ({ id, type }) => {
    const part = LESSON.parts.find((item) => item.id === id);
    return part ? partPicture(type, part.props) : null;
  },
});
createRoot(document.getElementById('root')!).render(<Intro />);
