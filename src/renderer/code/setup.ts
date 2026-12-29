import i18n from 'i18next';
import { setEnvironment } from '@blocks/environment';
import { useProject } from '../stores/project';
import { partPicture } from './part-picture';

/** Gives the blocks their texts and pictures. The checks need them too, even when no block is on screen. */
export function setUpBlocks(): void {
  const applyLanguage = () =>
    setEnvironment({
      t: (key, params) => i18n.t(key, params ?? {}),
      language: i18n.language,
      partPicture: ({ id, type }) => {
        const part = useProject.getState().project?.parts.find((item) => item.id === id);
        return part ? partPicture(type, part.props) : null;
      },
    });
  applyLanguage();
  i18n.on('languageChanged', applyLanguage);
}
