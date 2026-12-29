import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Issue } from '@shared/checks';
import { useChecks } from '../stores/checks';
import { CheckIcon, StopSignIcon, WarningIcon } from '../ui/icons';
import { issueText, showIssue } from './issues';

export function IssueList({ issues, onShow }: { issues: Issue[]; onShow: () => void }) {
  const { t } = useTranslation();
  return (
    <ul className="issue-list">
      {issues.map((issue, index) => (
        <li key={`${issue.key}${issue.block ?? issue.circuit?.[0] ?? ''}${index}`}>
          <button
            type="button"
            className={issue.level}
            onClick={() => {
              onShow();
              showIssue(issue);
            }}
          >
            <span className="issue-mark" aria-label={t(`checks.${issue.level}`)}>
              {issue.level === 'stop' ? <StopSignIcon /> : <WarningIcon />}
            </span>
            {issueText(t, issue)}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Shows in the corner whether the project has problems. A click opens the list. */
export function IssueChip() {
  const { t } = useTranslation();
  const issues = useChecks((state) => state.issues);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shown = open && issues.length > 0;

  useEffect(() => {
    if (!shown) return;
    const close = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('pointerdown', close, true);
    return () => window.removeEventListener('pointerdown', close, true);
  }, [shown]);

  const level = issues[0]?.level ?? 'fine';
  return (
    <div
      ref={box}
      className="issue-chip"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      {shown && (
        <section className="issue-panel" aria-label={t('checks.title')}>
          <IssueList issues={issues} onShow={() => setOpen(false)} />
        </section>
      )}
      <button
        type="button"
        className={`issue-button ${level}`}
        disabled={issues.length === 0}
        aria-expanded={shown}
        onClick={() => setOpen(!open)}
      >
        <span className="issue-mark">
          {level === 'fine' ? <CheckIcon size={18} /> : level === 'stop' ? <StopSignIcon /> : <WarningIcon />}
        </span>
        <span aria-live="polite">
          {issues.length === 0 ? t('checks.ok') : t('checks.count', { count: issues.length })}
        </span>
      </button>
    </div>
  );
}
