import { useSyncExternalStore } from 'react';
import { useBoardStore } from '../hooks/useBoardStore';
import { pdfStore, type PdfLoadPhase } from '../store/pdf-store';
import { useT } from '../i18n/react';
import { msg, type MessageRef } from '../i18n';

/**
 * "Another board is loading" — shown in every visible board panel while a
 * board is being parsed or its scene built.
 *
 * Parsing runs in a worker and costs nothing here; the scene build that
 * follows runs on the main thread and freezes the page for as long as it
 * takes — about 0.7 s on a 3369-part board on this Mac, several seconds on
 * a tablet. During that time a finger on the glass gets no answer at all,
 * which read as "touch is blocked" (2026-09-28). The renderer defers the
 * build by one painted frame precisely so this banner is on screen before
 * the freeze begins; the banner itself only explains the wait, it takes no
 * input.
 */
const subscribePdf = (cb: () => void) => pdfStore.subscribe(cb);
const getPdfLoads = () => pdfStore.loads;

/** What a PDF load phase says to a user. Kept local (rather than importing
 *  pdf-store's own PDF_LOAD_PHASE_TEXT) so this banner's copy can be
 *  translated independently of that still-untranslated module. */
const PHASE_LABEL: Record<PdfLoadPhase, MessageRef> = {
  downloading: msg('bgLoad.phase.downloading', 'Downloading'),
  reading: msg('bgLoad.phase.reading', 'Reading the file'),
  parsing: msg('bgLoad.phase.parsing', 'Opening'),
  rendering: msg('bgLoad.phase.rendering', 'Drawing the first page'),
  failed: msg('bgLoad.phase.failed', 'Could not open'),
};

/** PDFs too (2026-10-09): a PDF opened from the library, or auto-loaded with
 *  its board, used to load with nothing on screen at all — the panel only
 *  appeared once the file was parsed. Its phase comes from pdfStore.loads. */
export function BackgroundLoadBanner() {
  const t = useT();
  const { backgroundLoads } = useBoardStore();
  const pdfLoads = useSyncExternalStore(subscribePdf, getPdfLoads);
  const total = backgroundLoads.count + pdfLoads.count;
  if (total === 0) return null;
  const names = [...backgroundLoads.names, ...pdfLoads.names];
  let label: string;
  if (total > 1) {
    label = backgroundLoads.count === 0
      ? t('bgLoad.multiple.pdfs', '{n, plural, one {Loading # PDF…} other {Loading # PDFs…}}', { n: total })
      : pdfLoads.count === 0
        ? t('bgLoad.multiple.boards', '{n, plural, one {Loading # board…} other {Loading # boards…}}', { n: total })
        : t('bgLoad.multiple.files', '{n, plural, one {Loading # file…} other {Loading # files…}}', { n: total });
  } else if (backgroundLoads.count === 1) {
    label = t('bgLoad.single.board', 'Loading {name}…', { name: backgroundLoads.names[0] });
  } else {
    const l = pdfLoads.byName[pdfLoads.names[0]];
    label = t('bgLoad.single.pdf', '{phase} {name}…', { phase: t(PHASE_LABEL[l.phase]), name: l.name });
  }
  return (
    <div className="background-load-banner" role="status" data-testid="background-load-banner"
         title={names.join('\n')}>
      <span className="background-load-spinner" aria-hidden="true" />
      <span className="background-load-banner-text">
        <span translate="no">{label}</span>
        {backgroundLoads.count > 0 && <> <span className="background-load-banner-hint">{t('bgLoad.pauseHint', 'the view may pause until it is ready')}</span></>}
      </span>
    </div>
  );
}
