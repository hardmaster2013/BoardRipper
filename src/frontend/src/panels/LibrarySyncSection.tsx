/**
 * Library Sync section — embedded into the Settings → Library tab.
 *
 * Surfaces three things in one block (per product spec):
 *   1. Library sync (download from a CopyParty/WebDAV source) — full config
 *      editor, schedule, target folder picker with RW/RO check, manual run,
 *      live progress.
 *   2. Indexing process — read-only mirror of databankStore.scanStatus, so
 *      the user can see when the scanner is busy without leaving this tab.
 *   3. Software-update status — read-only mirror of updateStore.
 */

import { useEffect, useMemo, useState } from 'react';
import { useDatabank } from '../hooks/useDatabank';
import { isElectron } from '../store/databank-store';
import { useLibrarySync } from '../hooks/useLibrarySync';
import { useUpdateStore } from '../hooks/useUpdateStore';
import {
  librarySyncStore,
  type SyncSchedule,
  type TargetCheck,
} from '../store/librarysync-store';
import { updateStore } from '../store/update-store';
import { StandaloneCollapsibleSection } from './settings/StandaloneCollapsibleSection';
import { useT } from '../i18n/react';

// ---- Helpers ----------------------------------------------------------------

function fmtBytes(n?: number): string {
  if (!n) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = n; let i = 0;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
  return `${v.toFixed(i ? 1 : 0)} ${u[i]}`;
}
function fmtTime(time?: string | number): string {
  if (time === undefined || time === null || time === '') return '—';
  const d = typeof time === 'number' ? new Date(time) : new Date(time);
  return isNaN(d.getTime()) ? '—' : d.toLocaleString();
}
function fmtNum(n?: number): string {
  return n === undefined || n === null ? '—' : n.toLocaleString();
}

// ---- Public component -------------------------------------------------------

export function LibrarySyncSection() {
  const t = useT();
  const { backendAvailable } = useDatabank();
  const { config, configLoaded } = useLibrarySync();
  // WebDAV library sync is a NAS-hosting concern, excluded from desktop
  // regardless of whether the backend sidecar is running (design spec §9).
  if (isElectron()) return null;
  if (!backendAvailable) {
    return (
      <StandaloneCollapsibleSection title={t('librarySync.title', 'Library Sync')} defaultOpen={false} storageKey="library-sync" searchSectionId="library-sync">
        <div className="color-rule-hint">
          {t('librarySync.backendUnavailable.body', 'Library sync needs the backend — it will be configurable once the server is reachable.')}
        </div>
      </StandaloneCollapsibleSection>
    );
  }

  // WebDAV mirroring is a niche power feature — collapsed by default, with
  // the configured state summarised in the header so it's collapsed ≠ hidden.
  const summary = !configLoaded ? undefined : config.enabled
    ? t('librarySync.config.summaryOn', 'on · {schedule}', { schedule: config.schedule })
    : t('librarySync.config.summaryOff', 'off');
  return (
    <StandaloneCollapsibleSection title={t('librarySync.title', 'Library Sync')} defaultOpen={false} summary={summary}
      storageKey="library-sync" searchSectionId="library-sync">
      <SyncConfigCard />
      <SyncProgressCard />
      <SyncErrorsCard />
      <IndexingStatusCard />
    </StandaloneCollapsibleSection>
  );
}

// ---- 1. Config card ---------------------------------------------------------

function SyncConfigCard() {
  const t = useT();
  const { config, configLoaded, status } = useLibrarySync();
  const [draft, setDraft] = useState(() => ({
    enabled: config.enabled,
    url: config.url,
    user: config.user,
    target: config.target,
    schedule: config.schedule,
    strict: config.strict,
    password: '',
    clearPassword: false,
  }));
  const [pristine, setPristine] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [tgtCheck, setTgtCheck] = useState<TargetCheck | null>(null);
  const [tgtChecking, setTgtChecking] = useState(false);

  // Re-sync local draft from server config whenever it loads/changes
  useEffect(() => {
    if (!configLoaded) return;
    setDraft(d => ({
      ...d,
      enabled: config.enabled,
      url: config.url,
      user: config.user,
      target: config.target,
      schedule: config.schedule,
      strict: config.strict,
      password: '',
      clearPassword: false,
    }));
    setPristine(true);
  }, [configLoaded, config.enabled, config.url, config.user, config.target, config.schedule, config.strict]);

  // Live RW/RO check on the candidate target
  useEffect(() => {
    if (!draft.target) { setTgtCheck(null); return; }
    let cancelled = false;
    setTgtChecking(true);
    const timer = setTimeout(async () => {
      try {
        const c = await librarySyncStore.checkTarget(draft.target);
        if (!cancelled) setTgtCheck(c);
      } finally {
        if (!cancelled) setTgtChecking(false);
      }
    }, 350);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [draft.target]);

  const update = <K extends keyof typeof draft>(k: K, v: (typeof draft)[K]) => {
    setDraft(d => ({ ...d, [k]: v }));
    setPristine(false);
  };

  const onSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const patch: Record<string, unknown> = {
        enabled: draft.enabled,
        url: draft.url.trim(),
        user: draft.user.trim(),
        target: draft.target.trim(),
        schedule: draft.schedule,
        strict: draft.strict,
      };
      if (draft.clearPassword) patch.clear_password = true;
      else if (draft.password) patch.password = draft.password;
      await librarySyncStore.saveConfig(patch);
      setPristine(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const onTest = async () => {
    setTestResult(t('librarySync.config.testing', 'Testing…'));
    try {
      // Save first if there are unsaved changes — test uses persisted creds
      if (!pristine) await onSave();
      const r = await librarySyncStore.testConnection();
      setTestResult(r.ok
        ? t('librarySync.config.testOk', 'OK — manifest is {size}', { size: fmtBytes(r.manifest_bytes) })
        : t('librarySync.config.testFailed', 'FAILED — {message}', { message: r.message }));
    } catch (e) {
      setTestResult(t('librarySync.config.testFailed', 'FAILED — {message}', { message: e instanceof Error ? e.message : String(e) }));
    }
  };

  const targetHint = useMemo(() => {
    if (!draft.target) return { txt: t('librarySync.config.targetHintEmpty', 'Empty — falls back to library folder'), kind: 'dim' as const };
    if (tgtChecking) return { txt: t('librarySync.config.targetHintChecking', 'Checking…'), kind: 'dim' as const };
    if (!tgtCheck) return { txt: '', kind: 'dim' as const };
    if (!tgtCheck.exists) return { txt: t('librarySync.config.targetHintNotExist', 'Path does not exist'), kind: 'err' as const };
    if (!tgtCheck.is_dir) return { txt: t('librarySync.config.targetHintNotDir', 'Path is a file (need a directory)'), kind: 'err' as const };
    if (!tgtCheck.writable) return { txt: t('librarySync.config.targetHintReadOnly', 'Read-only — {free} free', { free: fmtBytes(tgtCheck.free_bytes) }), kind: 'warn' as const };
    return { txt: t('librarySync.config.targetHintWritable', 'Writable · {free} free', { free: fmtBytes(tgtCheck.free_bytes) }), kind: 'ok' as const };
  }, [draft.target, tgtCheck, tgtChecking, t]);

  return (
    <div className="settings-section">
      <div className="settings-section-body">
        <h3 style={{ margin: '0 0 4px' }}>{t('librarySync.title', 'Library Sync')}</h3>
        <p style={{ fontSize: 12, color: '#888', lineHeight: 1.4, margin: '0 0 12px' }}>
          {t('librarySync.config.descriptionPrefix', 'Pull schematic / boardview files from a remote WebDAV / CopyParty source into the library folder. One-way only — by default no local files are deleted (toggle')} <em>{t('librarySync.config.descriptionEm', 'strict mirror')}</em> {t('librarySync.config.descriptionSuffix', 'to change that).')}
        </p>

        <Row label={t('librarySync.config.enabledLabel', 'Enabled')}>
          <input type="checkbox"
            checked={draft.enabled}
            onChange={e => update('enabled', e.target.checked)}
            disabled={status.running} />
        </Row>

        <Row label={t('librarySync.config.serverUrlLabel', 'Server URL')}>
          <input type="text"
            className="settings-library-input"
            placeholder="https://example.com"
            value={draft.url}
            onChange={e => update('url', e.target.value)}
            spellCheck={false} autoComplete="off" />
        </Row>

        <Row label={t('librarySync.config.usernameLabel', 'Username')}>
          <input type="text"
            className="settings-library-input"
            placeholder={t('librarySync.config.usernamePlaceholder', '(empty for anonymous)')}
            value={draft.user}
            onChange={e => update('user', e.target.value)}
            spellCheck={false} autoComplete="off" />
        </Row>

        <Row label={t('librarySync.config.passwordLabel', 'Password')}>
          <input type="password"
            className="settings-library-input"
            placeholder={config.has_password ? t('librarySync.config.passwordPlaceholderStored', '(stored — leave blank to keep)') : t('librarySync.config.passwordPlaceholderNotSet', '(not set)')}
            value={draft.password}
            onChange={e => { update('password', e.target.value); update('clearPassword', false); }}
            autoComplete="new-password" />
          {config.has_password && (
            <label style={{ marginLeft: 8, fontSize: 11, color: '#888' }}>
              <input type="checkbox" checked={draft.clearPassword}
                onChange={e => { update('clearPassword', e.target.checked); if (e.target.checked) update('password', ''); }} />
              {' '}{t('librarySync.config.clearStoredLabel', 'clear stored')}
            </label>
          )}
        </Row>

        <Row label={t('librarySync.config.targetFolderLabel', 'Target folder')}>
          <input type="text"
            className="settings-library-input"
            placeholder={t('librarySync.config.targetPlaceholder', '(empty = use library folder)')}
            value={draft.target}
            onChange={e => update('target', e.target.value)}
            spellCheck={false} autoComplete="off" />
        </Row>
        <div style={{ marginLeft: 'calc(var(--settings-label-w, 140px) + 8px)', marginTop: -4, marginBottom: 8, fontSize: 11 }}>
          <span style={{ color: targetHint.kind === 'err' ? '#c33' : targetHint.kind === 'warn' ? '#c80' : targetHint.kind === 'ok' ? '#393' : '#888' }}>
            {targetHint.txt}
          </span>
        </div>

        <Row label={t('librarySync.config.scheduleLabel', 'Schedule')}>
          <select value={draft.schedule}
            onChange={e => update('schedule', e.target.value as SyncSchedule)}>
            <option value="off">{t('librarySync.config.scheduleOff', 'off (manual only)')}</option>
            <option value="daily">{t('librarySync.config.scheduleDaily', 'daily, 03:00 local')}</option>
            <option value="weekly">{t('librarySync.config.scheduleWeekly', 'weekly, Sunday 03:00 local')}</option>
            <option value="monthly">{t('librarySync.config.scheduleMonthly', 'monthly, 1st 03:00 local')}</option>
          </select>
        </Row>

        <Row label={t('librarySync.config.strictMirrorLabel', 'Strict mirror')}>
          <input type="checkbox"
            checked={draft.strict}
            onChange={e => update('strict', e.target.checked)}
            disabled={status.running} />
          <span style={{ marginLeft: 6, fontSize: 11, color: draft.strict ? '#c80' : '#888' }}>
            {draft.strict ? t('librarySync.config.strictMirrorWarnOn', 'WILL delete local files not on source') : t('librarySync.config.strictMirrorWarnOff', 'never deletes (recommended)')}
          </span>
        </Row>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
          <button onClick={onSave} disabled={saving || pristine}>
            {saving ? t('librarySync.config.saving', 'Saving…') : pristine ? t('librarySync.config.saved', 'Saved') : t('librarySync.config.save', 'Save')}
          </button>
          <button onClick={onTest} disabled={saving || !draft.url}>{t('librarySync.config.testConnection', 'Test connection')}</button>
          {!status.running ? (
            <button onClick={() => librarySyncStore.start()} disabled={!draft.url || !pristine}>
              {t('librarySync.config.syncNow', 'Sync now')}
            </button>
          ) : (
            <button onClick={() => librarySyncStore.stop()}>{t('librarySync.config.cancelSync', 'Cancel sync')}</button>
          )}
          {testResult && (
            <span style={{ fontSize: 12, color: testResult.startsWith('OK') ? '#393' : testResult.startsWith('Testing') ? '#888' : '#c33' }}>
              {testResult}
            </span>
          )}
          {error && <span style={{ fontSize: 12, color: '#c33' }}>{error}</span>}
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="settings-row settings-toggle-row" style={{ alignItems: 'center', gap: 8, marginBottom: 6 }}>
      <label className="settings-label" style={{ minWidth: 'var(--settings-label-w, 140px)' }}>{label}</label>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6 }}>{children}</div>
    </div>
  );
}

// ---- 2. Live progress card --------------------------------------------------

function SyncProgressCard() {
  const t = useT();
  const { status } = useLibrarySync();
  const pct = status.files_total > 0 ? Math.round((status.files_done / status.files_total) * 100) : 0;
  const bytePct = status.bytes_total > 0 ? Math.round((status.bytes_done / status.bytes_total) * 100) : 0;
  const ranBefore = !!status.last_run_at_iso;
  const showLive = status.running || status.phase === 'done' || status.phase === 'error' || status.phase === 'cancelled';
  if (!showLive && !ranBefore) return null;

  return (
    <div className="settings-section">
      <div className="settings-section-body">
        <h3 style={{ margin: '0 0 8px' }}>
          {t('librarySync.progress.title', 'Sync progress')}
          {status.running && <span style={{ marginLeft: 8, fontSize: 12, color: '#393' }}>{t('librarySync.progress.running', '● running')}</span>}
          {!status.running && status.phase === 'error' && <span style={{ marginLeft: 8, fontSize: 12, color: '#c33' }}>{t('librarySync.progress.failed', '✕ failed')}</span>}
          {!status.running && status.phase === 'done' && <span style={{ marginLeft: 8, fontSize: 12, color: '#393' }}>{t('librarySync.progress.done', '✓ done')}</span>}
          {!status.running && status.phase === 'cancelled' && <span style={{ marginLeft: 8, fontSize: 12, color: '#888' }}>{t('librarySync.progress.cancelled', '○ cancelled')}</span>}
        </h3>

        {showLive && (
          <>
            <DetailRow label={t('librarySync.progress.phaseLabel', 'phase')} value={status.phase} />
            <DetailRow label={t('librarySync.progress.descriptionLabel', 'description')} value={status.description || '—'} />
            <DetailRow label={t('librarySync.progress.filesLabel', 'files')} value={
              status.files_total > 0
                ? `${fmtNum(status.files_done)} / ${fmtNum(status.files_total)} (${pct}%)`
                : fmtNum(status.files_done)
            } />
            {status.files_total > 0 && <Bar value={pct} />}
            {status.bytes_total > 0 && (
              <>
                <DetailRow label={t('librarySync.progress.bytesLabel', 'bytes')} value={`${fmtBytes(status.bytes_done)} / ${fmtBytes(status.bytes_total)} (${bytePct}%)`} />
                <Bar value={bytePct} />
              </>
            )}
            {status.current_file && <DetailRow label={t('librarySync.progress.currentLabel', 'current')} value={status.current_file} />}
            <DetailRow label={t('librarySync.progress.errorsLabel', 'errors')} value={fmtNum(status.errors)} />
            <DetailRow label={t('librarySync.progress.startedLabel', 'started')} value={fmtTime(status.started_at_iso)} />
          </>
        )}

        {ranBefore && (
          <div style={{ marginTop: showLive ? 12 : 0, paddingTop: showLive ? 8 : 0, borderTop: showLive ? '1px solid var(--border-color, #333)' : 'none' }}>
            <DetailRow label={t('librarySync.progress.lastRunLabel', 'last run')} value={fmtTime(status.last_run_at_iso)} />
            <DetailRow label={t('librarySync.progress.lastFilesLabel', 'last files')} value={fmtNum(status.last_run_files)} />
            <DetailRow label={t('librarySync.progress.lastBytesLabel', 'last bytes')} value={fmtBytes(status.last_run_bytes)} />
            <DetailRow label={t('librarySync.progress.lastExitLabel', 'last exit')} value={status.last_run_exit === undefined ? '—' : String(status.last_run_exit)} />
            {status.last_run_message && <DetailRow label={t('librarySync.progress.lastMessageLabel', 'last message')} value={status.last_run_message} />}
            {status.next_run_at_iso && <DetailRow label={t('librarySync.progress.nextRunLabel', 'next run')} value={fmtTime(status.next_run_at_iso)} />}
          </div>
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 12, padding: '1px 0' }}>
      <span style={{ color: '#888', minWidth: 110, textTransform: 'lowercase' }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-mono, monospace)', wordBreak: 'break-all' }}>{value}</span>
    </div>
  );
}

function Bar({ value }: { value: number }) {
  return (
    <div style={{ height: 2, background: 'var(--border-color, #333)', margin: '4px 0 8px' }}>
      <div style={{ width: `${Math.min(100, Math.max(0, value))}%`, height: '100%', background: '#5b8def', transition: 'width 0.25s linear' }} />
    </div>
  );
}

// ---- 2b. Recent errors -----------------------------------------------------

function SyncErrorsCard() {
  const t = useT();
  const { status } = useLibrarySync();
  const errs = status.recent_errors || [];
  if (errs.length === 0 && status.errors === 0) return null;

  return (
    <div className="settings-section">
      <div className="settings-section-body">
        <h3 style={{ margin: '0 0 8px' }}>
          {t('librarySync.errors.title', 'Recent sync errors')}
          <span style={{ marginLeft: 8, fontSize: 12, color: '#c33' }}>
            {status.errors > 0 ? t('librarySync.errors.totalBadge', '{n} total', { n: status.errors }) : ''}
          </span>
        </h3>
        {errs.length === 0 ? (
          <div style={{ fontSize: 12, color: '#888' }}>
            {t('librarySync.errors.earlierOnly', '({n} earlier — buffer cleared on next run)', { n: status.errors })}
          </div>
        ) : (
          <div style={{
            background: 'var(--bg-primary, #0a0a0a)',
            border: '1px solid var(--border-color, #333)',
            maxHeight: 240,
            overflow: 'auto',
            fontFamily: 'var(--font-mono, monospace)',
            fontSize: 11,
            padding: 8,
          }}>
            {errs.slice().reverse().map((e, i) => (
              <div key={`${e.time_iso}-${i}`} style={{ padding: '2px 0', borderBottom: i < errs.length - 1 ? '1px solid var(--border-color, #222)' : 'none' }}>
                <span style={{ color: '#888' }}>{new Date(e.time_iso).toLocaleTimeString()}</span>
                {' '}
                <span style={{ color: '#c33' }}>✕</span>
                {' '}
                <span style={{ color: '#ccc' }}>{e.path}</span>
                <div style={{ color: '#c66', paddingLeft: 8 }}>{e.message}</div>
              </div>
            ))}
          </div>
        )}
        <div style={{ fontSize: 11, color: '#666', marginTop: 6 }}>
          {t('librarySync.errors.showingLastPrefix', 'Showing last {shown} of {total}. Full log:', { shown: errs.length, total: status.errors })} <code>docker logs boardripper</code> {t('librarySync.errors.showingLastSuffix', 'on the NAS.')}
        </div>
      </div>
    </div>
  );
}

// ---- 3. Indexing status (read-only mirror of databank scan) -----------------

function IndexingStatusCard() {
  const t = useT();
  const { scanStatus } = useDatabank();
  if (!scanStatus) return null;
  const running = scanStatus.running;

  return (
    <div className="settings-section">
      <div className="settings-section-body">
        <h3 style={{ margin: '0 0 8px' }}>
          {t('librarySync.indexing.title', 'Indexing')}
          {running && <span style={{ marginLeft: 8, fontSize: 12, color: '#393' }}>{t('librarySync.indexing.scanning', '● scanning')}</span>}
          {!running && <span style={{ marginLeft: 8, fontSize: 12, color: '#888' }}>{t('librarySync.indexing.idle', '○ idle')}</span>}
        </h3>
        {running && (
          <>
            <DetailRow label={t('librarySync.progress.phaseLabel', 'phase')} value={scanStatus.phase || '—'} />
            <DetailRow label={t('librarySync.progress.filesLabel', 'files')} value={`${fmtNum(scanStatus.scanned)} / ${fmtNum(scanStatus.total)}`} />
            <DetailRow label={t('librarySync.indexing.addedLabel', 'added')} value={fmtNum(scanStatus.added)} />
            <DetailRow label={t('librarySync.indexing.updatedLabel', 'updated')} value={fmtNum(scanStatus.updated)} />
            <DetailRow label={t('librarySync.progress.errorsLabel', 'errors')} value={fmtNum(scanStatus.errors)} />
            {scanStatus.last_file && <DetailRow label={t('librarySync.progress.currentLabel', 'current')} value={scanStatus.last_file} />}
          </>
        )}
        {!running && scanStatus.completed_at && (
          <DetailRow label={t('librarySync.indexing.lastCompletedLabel', 'last completed')} value={fmtTime(scanStatus.completed_at)} />
        )}
      </div>
    </div>
  );
}

// ---- 4. Software-update status ----------------------------------------------

/** Software-update section — lives on Settings ▸ System (moved out of
 *  Library Sync, where nobody looked for it). Read-only status mirror of
 *  updateStore plus a manual "Check now" and the only discoverable mention
 *  of the drop-to-update recovery path outside a mid-drag overlay. */
export function SoftwareUpdateSection() {
  const t = useT();
  const update = useUpdateStore();
  const [checking, setChecking] = useState(false);
  if (!update.state) return null;
  const has = update.state.has_update;
  const summary = has ? t('librarySync.update.summaryAvailable', 'update available') : update.state.current_version;
  const handleCheck = async () => {
    if (checking) return;
    setChecking(true);
    try { await updateStore.check(); } finally { setChecking(false); }
  };
  return (
    <StandaloneCollapsibleSection title={t('librarySync.update.title', 'Software update')} summary={summary}
      storageKey="software-update" searchSectionId="updates">
      <div style={{ marginBottom: 8 }}>
        {has && <span style={{ fontSize: 12, color: '#c80' }}>{t('librarySync.update.badgeAvailable', '● update available')}</span>}
        {!has && update.state.current_version !== 'dev' && <span style={{ fontSize: 12, color: '#393' }}>{t('librarySync.update.badgeUpToDate', '● up to date')}</span>}
      </div>
      <DetailRow label={t('librarySync.update.currentVersionLabel', 'current version')} value={update.state.current_version} />
      {update.state.latest_version && <DetailRow label={t('librarySync.update.latestVersionLabel', 'latest version')} value={update.state.latest_version} />}
      <DetailRow label={t('librarySync.update.lastCheckedLabel', 'last checked')} value={fmtTime(update.state.checked_at)} />
      {update.state.error && <DetailRow label={t('librarySync.update.errorLabel', 'error')} value={update.state.error} />}
      <div style={{ marginTop: 8 }}>
        <button className="settings-action-btn" onClick={handleCheck} disabled={checking}>
          {checking ? t('librarySync.update.checking', 'Checking…') : t('librarySync.update.checkNow', 'Check now')}
        </button>
      </div>
      <p className="settings-hint" style={{ marginTop: 8 }}>
        {t('librarySync.update.recoveryPrefix', "Recovery: if the app can't reach the update servers, download the signed update bundle (")}<code>boardripper-update-v*.tar</code>{t('librarySync.update.recoverySuffix', ') on another machine and drag it onto this window — it verifies and installs offline.')}
      </p>
    </StandaloneCollapsibleSection>
  );
}
