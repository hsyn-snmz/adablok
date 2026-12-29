import * as Blockly from 'blockly/core';
import * as german from 'blockly/msg/de';
import * as english from 'blockly/msg/en';
import * as spanish from 'blockly/msg/es';
import * as french from 'blockly/msg/fr';
import * as portuguese from 'blockly/msg/pt-br';
import * as turkish from 'blockly/msg/tr';
import { environment } from './environment';

const TEXTS: Record<string, unknown> = {
  de: german,
  en: english,
  es: spanish,
  fr: french,
  pt: portuguese,
  tr: turkish,
};

/** Gives Blockly its own few texts. Without them it cannot create a workspace. */
export function setBlocklyLanguage(): void {
  Blockly.setLocale((TEXTS[environment().language] ?? english) as Record<string, string>);
}
