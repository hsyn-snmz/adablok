import type { TFunction } from 'i18next';
import type { Issue } from '@shared/checks';
import { partName, pinName } from '../circuit/names';
import { markBlock } from '../code/code-problems';
import { useCircuitUi } from '../stores/circuit';
import { switchSection } from '../stores/project';

/** The message of an issue in the language of the app. */
export function issueText(t: TFunction, { key, values = {} }: Issue): string {
  const { pin, otherPin, part, leg, text } = values;
  const pinText = (form: string, name: string) => t(`checks.${form}${name.startsWith('A') ? 'A' : ''}`, { pin: name });
  return t(`checks.${key}`, {
    text,
    ...(pin ? { pin: pinText('pin', pin), pinTo: pinText('pinTo', pin) } : {}),
    ...(otherPin ? { otherPinAt: pinText('pinAt', otherPin) } : {}),
    ...(part ? { part: partName(t, part) } : {}),
    ...(part && leg ? { leg: pinName(t, part, leg) } : {}),
  });
}

/** Opens the section of the issue and points at the part or block. */
export function showIssue(issue: Issue): void {
  if (issue.block) {
    switchSection('code');
    markBlock(issue.block);
  } else {
    switchSection('circuit');
    useCircuitUi.getState().point(issue.circuit ?? []);
  }
}
