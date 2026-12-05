import { useState } from 'react';
import { readSession, clearSession, restoreSession, type SavedSession } from '../store/session-store';
import { useT } from '../i18n/react';

/** Boot prompt: if a previous session's boards/PDFs were open, ask whether to
 *  reopen or discard. Never auto-restores — so a board that hung the app last
 *  time can't re-hang on load (the user discards first). The file list lets the
 *  user de-select individual boards/PDFs before reopening. */
export function SessionRestorePrompt() {
  const t = useT();
  // Read once at mount: a non-empty saved session means we should ask.
  const [session, setSession] = useState<SavedSession | null>(() => {
    const s = readSession();
    return s && s.entries.length > 0 ? s : null;
  });
  const [busy, setBusy] = useState(false);
  // Default: everything checked; the user unchecks what they don't want.
  const [selected, setSelected] = useState<Set<number>>(() => new Set(session?.entries.map((_, i) => i) ?? []));

  if (!session) return null;

  const boards = session.entries.filter(e => e.kind === 'board').length;
  const pdfs = session.entries.filter(e => e.kind === 'pdf').length;
  const bodyKind = boards > 0 && pdfs > 0 ? 'both' : pdfs > 0 ? 'pdfsOnly' : 'boardsOnly';

  const toggle = (i: number) => setSelected(prev => {
    const next = new Set(prev);
    if (next.has(i)) next.delete(i); else next.add(i);
    return next;
  });

  const onReopen = async () => {
    const entries = session.entries.filter((_, i) => selected.has(i));
    if (entries.length === 0) { clearSession(); setSession(null); return; }
    setBusy(true);
    try { await restoreSession({ ...session, entries }); } finally { setSession(null); }
  };
  const onDiscard = () => { clearSession(); setSession(null); };

  const allSelected = selected.size === session.entries.length;

  return (
    <div className="session-restore-backdrop" role="dialog" aria-modal="true" data-testid="session-restore-prompt">
      <div className="session-restore-card">
        <div className="session-restore-title">{t('sessionRestore.title', 'Reopen your last session?')}</div>
        <div className="session-restore-body">
          {t(
            'sessionRestore.body',
            "{kind, select, boardsOnly {{boards, plural, one {# board} other {# boards}} were open} pdfsOnly {{pdfs, plural, one {# PDF} other {# PDFs}} were open} other {{boards, plural, one {# board} other {# boards}} and {pdfs, plural, one {# PDF} other {# PDFs}} were open}} — uncheck any you don't want to reopen.",
            { kind: bodyKind, boards, pdfs },
          )}
        </div>
        <div className="session-restore-list" data-testid="session-restore-list">
          {session.entries.map((e, i) => (
            <label key={`${e.kind}:${e.fileName}:${i}`} className="session-restore-item">
              <input
                type="checkbox"
                checked={selected.has(i)}
                onChange={() => toggle(i)}
                disabled={busy}
                data-testid="session-restore-check"
              />
              <span className="session-restore-item-kind">{e.kind === 'pdf' ? t('sessionRestore.item.kindPdf', 'PDF') : t('sessionRestore.item.kindBoard', 'Board')}</span>
              <span className="session-restore-item-name" title={e.fileName}>{e.fileName}</span>
            </label>
          ))}
        </div>
        <div className="session-restore-actions">
          <button className="session-restore-btn" data-testid="session-discard" onClick={onDiscard} disabled={busy}>
            {t('sessionRestore.actions.discard', 'Discard')}
          </button>
          <button
            className="session-restore-btn primary"
            data-testid="session-reopen"
            onClick={onReopen}
            disabled={busy || selected.size === 0}
          >
            {busy
              ? t('sessionRestore.actions.reopening', 'Reopening…')
              : allSelected
                ? t('sessionRestore.actions.reopen', 'Reopen')
                : t('sessionRestore.actions.reopenCount', 'Reopen ({n})', { n: selected.size })}
          </button>
        </div>
      </div>
    </div>
  );
}
