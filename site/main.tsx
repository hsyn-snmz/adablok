import '@fontsource-variable/lexend/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '@renderer/styles/tokens.css';
import './site.css';
import { createRoot } from 'react-dom/client';
import { changeLanguage, firstLanguage } from './language';
import { Page } from './page';

await changeLanguage(await firstLanguage());
createRoot(document.getElementById('root')!).render(<Page />);
