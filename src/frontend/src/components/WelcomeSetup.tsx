/**
 * First-run welcome / input setup modal.
 *
 * "Demonstrate to set": the user picks one of four actions (Board Pan/Zoom,
 * PDF Pan/Zoom) and performs the gesture they want for it in a shared test
 * window. We detect the gesture, bind it, auto-fill its opposite, tick the
 * chip, and auto-advance to the next surface. OS momentum is detected live and
 * leaves BoardRipper's own glide OFF so the two don't compound. Everything is
 * applied on Save; the verbose Debug-panel recognizer remains for inspection.
 *
 * Styling reuses the .library-modal-* shell plus .welcome-* additions.
 */

import { useSyncExternalStore, useState, useRef, useEffect, useCallback } from 'react';
import { welcomeStore } from '../store/welcome-store';
import { renderSettingsStore } from '../store/render-settings';
import { PDF_INERTIA_KEY } from '../panels/PdfViewerPanel';
import {
  boardScrollBindings,
  loadScrollBindings,
  saveScrollBindings,
  type BoardScrollBindings,
  type ScrollBindings,
} from '../store/scroll-bindings';
import {
  WheelGestureClassifier,
  InertiaDetector,
  classifyPointerDrag,
  recommendSetting,
  type GestureVerdict,
  type PointerSample,
  type Surface,
  type Action,
  type BoardSettingPatch,
} from '../store/input-recognizer';
import { log } from '../store/log-store';
import { msg, type MessageRef } from '../i18n';
import { useT } from '../i18n/react';

type ActionKey = 'board-pan' | 'board-zoom' | 'pdf-pan' | 'pdf-zoom';
const QUIET_GAP_MS = 250;

function parse(key: ActionKey): { surface: Surface; action: Action } {
  const [surface, action] = key.split('-') as [Surface, Action];
  return { surface, action };
}

const SLOT_GESTURE: Record<'bare' | 'shift' | 'meta', MessageRef> = {
  bare: msg('welcomeSetup.gesture.scroll', 'scroll'),
  shift: msg('welcomeSetup.gesture.shiftScroll', 'Shift+scroll'),
  meta: msg('welcomeSetup.gesture.metaScroll', 'Cmd+scroll'),
};

function boardGesture(action: Action, b: BoardScrollBindings, dragToZoom: boolean, t: ReturnType<typeof useT>): string {
  const parts: string[] = (['bare', 'shift', 'meta'] as const).filter(s => b[s] === action).map(s => t(SLOT_GESTURE[s]));
  if (action === 'pan') {
    if (!dragToZoom) parts.push(t('welcomeSetup.gesture.drag', 'drag'));
  } else {
    parts.push(t('welcomeSetup.gesture.pinch', 'pinch'));
    if (dragToZoom) parts.push(t('welcomeSetup.gesture.drag', 'drag'));
  }
  return parts.length ? parts.join(' · ') : '—';
}

function pdfGesture(action: Action, b: ScrollBindings, t: ReturnType<typeof useT>): string {
  const parts: string[] = (['bare', 'shift', 'meta'] as const).filter(s => b[s] === action).map(s => t(SLOT_GESTURE[s]));
  // The PDF always pans by dragging and zooms by pinch (built in).
  parts.push(action === 'zoom' ? t('welcomeSetup.gesture.pinch', 'pinch') : t('welcomeSetup.gesture.drag', 'drag'));
  return parts.join(' · ');
}

export function WelcomeSetup() {
  const open = useSyncExternalStore(welcomeStore.subscribe, welcomeStore.getSnapshot);
  if (!open) return null;
  return <WelcomeSetupBody />;
}

function WelcomeSetupBody() {
  const t = useT();
  const [boardPatch, setBoardPatch] = useState<BoardSettingPatch>({});
  const [pdf, setPdf] = useState<ScrollBindings>(() => loadScrollBindings());
  const [momentum, setMomentum] = useState(() => !renderSettingsStore.globalSettings.disableInertia);
  const [osMomentum, setOsMomentum] = useState(false);
  const [target, setTarget] = useState<ActionKey>('board-pan');
  const [boardTouched, setBoardTouched] = useState(false);
  const [pdfTouched, setPdfTouched] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const boardBindings = boardScrollBindings({ ...renderSettingsStore.globalSettings, ...boardPatch });
  const dtz = boardPatch.dragToZoom ?? renderSettingsStore.globalSettings.dragToZoom;

  const boxRef = useRef<HTMLDivElement>(null);
  const classifierRef = useRef(new WheelGestureClassifier());
  const inertiaRef = useRef(new InertiaDetector());
  const lastWheelRef = useRef(0);

  const gestureFor = (key: ActionKey): string => {
    const { surface, action } = parse(key);
    return surface === 'board' ? boardGesture(action, boardBindings, dtz, t) : pdfGesture(action, pdf, t);
  };

  const capture = useCallback((verdict: GestureVerdict) => {
    const { surface, action } = parse(target);
    const rec = recommendSetting({ surface, action, verdict, currentPdf: pdf });
    if (!rec.ok) {
      setFeedback({ ok: false, text: rec.summary });
      return;
    }
    if (rec.board) setBoardPatch(prev => ({ ...prev, ...rec.board }));
    if (rec.pdf) setPdf(rec.pdf);

    const nextBoardTouched = boardTouched || surface === 'board';
    const nextPdfTouched = pdfTouched || surface === 'pdf';
    setBoardTouched(nextBoardTouched);
    setPdfTouched(nextPdfTouched);
    setFeedback({ ok: true, text: t('welcomeSetup.feedback.detected', 'detected: {label}', { label: verdict.label }) });

    // Auto-advance to the first surface that hasn't been set yet.
    if (!nextBoardTouched) setTarget('board-pan');
    else if (!nextPdfTouched) setTarget('pdf-pan');
  }, [target, pdf, boardTouched, pdfTouched, t]);

  // Live capture: native wheel (passive:false) so we can preventDefault and
  // Ctrl+wheel pinch doesn't zoom the page. Inertia is fed every event (the
  // momentum tail needs the whole burst); the gesture is captured once per
  // burst, on the first event after a quiet gap.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { verdict } = classifierRef.current.feed(e);
      const inertia = inertiaRef.current.feed(e);
      if (inertia.hasInertia) {
        setMomentum(false);
        setOsMomentum(true);
      }
      const now = performance.now();
      const gap = lastWheelRef.current > 0 ? now - lastWheelRef.current : Infinity;
      lastWheelRef.current = now;
      if (gap > QUIET_GAP_MS) capture(verdict);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [capture]);

  // Click-drag capture. Listen on window so a drag that leaves the box still
  // completes; an AbortController tears both listeners down on pointerup.
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const drag = {
      startX: e.clientX, startY: e.clientY, startT: performance.now(),
      button: e.button, pointerType: e.pointerType,
      lastX: e.clientX, lastY: e.clientY, moveCount: 0,
      shiftKey: e.shiftKey, metaKey: e.metaKey, ctrlKey: e.ctrlKey, altKey: e.altKey,
    };
    const ctrl = new AbortController();
    const { signal } = ctrl;
    window.addEventListener('pointermove', (ev: PointerEvent) => {
      drag.moveCount++;
      drag.lastX = ev.clientX;
      drag.lastY = ev.clientY;
    }, { signal });
    window.addEventListener('pointerup', () => {
      ctrl.abort();
      const sample: PointerSample = {
        kind: 'pointer',
        pointerType: drag.pointerType,
        button: drag.button,
        buttons: 0,
        totalDx: drag.lastX - drag.startX,
        totalDy: drag.lastY - drag.startY,
        distance: Math.hypot(drag.lastX - drag.startX, drag.lastY - drag.startY),
        durationMs: performance.now() - drag.startT,
        moveCount: drag.moveCount,
        shiftKey: drag.shiftKey, metaKey: drag.metaKey, ctrlKey: drag.ctrlKey, altKey: drag.altKey,
      };
      const verdict = classifyPointerDrag(sample);
      if (verdict.confident) capture(verdict);
    }, { signal });
  }, [capture]);

  const onSave = () => {
    const cur = renderSettingsStore.globalSnapshot();
    renderSettingsStore.applyGlobal({ ...cur, ...boardPatch, disableInertia: !momentum });
    saveScrollBindings(pdf);
    localStorage.setItem(PDF_INERTIA_KEY, String(momentum));
    log.ui.log(`[welcome] saved: board=${JSON.stringify(boardBindings)}, pdf=${JSON.stringify(pdf)}, momentum=${momentum}`);
    welcomeStore.finish();
  };

  const { surface: tSurface, action: tAction } = parse(target);
  const touchedFor = (key: ActionKey) => (parse(key).surface === 'board' ? boardTouched : pdfTouched);

  const renderChip = (key: ActionKey) => {
    const { action } = parse(key);
    return (
      <button
        key={key}
        className={`welcome-chip${target === key ? ' is-active' : ''}${touchedFor(key) ? ' is-set' : ''}`}
        onClick={() => { setTarget(key); setFeedback(null); }}
      >
        <span className="welcome-chip-name">{action === 'pan' ? t('welcomeSetup.action.pan', 'Pan') : t('welcomeSetup.action.zoom', 'Zoom')}{touchedFor(key) ? ' ✓' : ''}</span>
        <span className="welcome-chip-gesture">{gestureFor(key)}</span>
      </button>
    );
  };

  return (
    <div className="library-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="library-modal library-modal-wide welcome-modal">
        <div className="library-modal-title" id="welcome-title">{t('welcomeSetup.title', 'Welcome to BoardRipper')}</div>
        <div className="library-modal-filename">
          {t('welcomeSetup.intro', "The most important step is navigation setup. Pick an action, then do the gesture you want for it in the box. You can change everything later in Settings.")}
        </div>

        <div className="welcome-chiprow">
          <span className="welcome-chiprow-label">{t('welcomeSetup.row.board', 'Board')}</span>
          {renderChip('board-pan')}
          {renderChip('board-zoom')}
        </div>
        <div className="welcome-chiprow">
          <span className="welcome-chiprow-label">{t('welcomeSetup.row.pdf', 'PDF')}</span>
          {renderChip('pdf-pan')}
          {renderChip('pdf-zoom')}
        </div>

        <div className="welcome-test" ref={boxRef} onPointerDown={onPointerDown}>
          <div className="welcome-test-prompt">
            {t('welcomeSetup.test.promptPrefix', 'Show how you want to')} <b>{tAction === 'pan' ? t('welcomeSetup.test.actionPanUpper', 'PAN') : t('welcomeSetup.test.actionZoomUpper', 'ZOOM')}</b> {t('welcomeSetup.test.promptMiddle', 'the')} <b>{tSurface === 'board' ? t('welcomeSetup.test.surfaceBoard', 'board') : t('welcomeSetup.test.surfacePdf', 'PDF')}</b>
            <br />{t('welcomeSetup.test.promptHint', 'scroll · swipe · pinch · drag here')}
          </div>
          {feedback && (
            <div className={`welcome-test-detected is-set${feedback.ok ? '' : ' is-err'}`}>
              {feedback.ok ? `→ ${feedback.text}` : feedback.text}
            </div>
          )}
        </div>

        <label className="welcome-check">
          <input type="checkbox" checked={momentum} onChange={e => { setMomentum(e.target.checked); }} />
          <span className="welcome-check-text">
            <b>{t('welcomeSetup.momentum.label', 'BoardRipper momentum')}</b> — {t('welcomeSetup.momentum.description', 'adds glide after a flick. Leave off if your device already scrolls with momentum.')}
            {osMomentum && <span className="welcome-check-note"> {t('welcomeSetup.momentum.osNote', 'Your device already does — left off.')}</span>}
          </span>
        </label>

        <div className="library-modal-actions">
          <button type="button" className="welcome-never-btn" onClick={() => welcomeStore.finish()}>
            {t('welcomeSetup.actions.neverShow', "Don't show again")}
          </button>
          <button type="button" onClick={() => welcomeStore.dismiss()}>{t('welcomeSetup.actions.skip', 'Skip for now')}</button>
          <button type="button" className="library-modal-save" onClick={onSave}>{t('welcomeSetup.actions.save', 'Save')}</button>
        </div>
      </div>
    </div>
  );
}
