import { FONT } from '@blocks/fields/base';

/** Blocks are measured with their fonts, so these have to be there first. */
export const blockFontsReady = () =>
  Promise.all([document.fonts.load(`600 17px ${FONT}`), document.fonts.load('500 15px "JetBrains Mono Variable"')]);
