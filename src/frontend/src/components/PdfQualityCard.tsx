/**
 * PDF quality preset — the PDF side of the board's QualityPresetCard, with
 * the same four names (`store/pdf-quality.ts`). Start page, beside the board
 * card; Settings ▸ Rendering has the same choice. Kept in step with every other
 * control through the `pdf-quality-changed` event the panels already obey.
 */
import { useEffect, useState } from 'react';
import {
  PDF_RENDER_QUALITY_OPTIONS, getPdfQualityConfig, loadPdfQuality,
  setPdfQuality, type PdfRenderQuality,
} from '../store/pdf-quality';
import { msg, type MessageRef } from '../i18n';
import { useT } from '../i18n/react';

/** The stored PDF quality, following changes made anywhere. */
export function usePdfQuality(): PdfRenderQuality {
  const [q, setQ] = useState<PdfRenderQuality>(loadPdfQuality);
  useEffect(() => {
    const on = (e: Event) => setQ((e as CustomEvent<PdfRenderQuality>).detail);
    window.addEventListener('pdf-quality-changed', on);
    return () => window.removeEventListener('pdf-quality-changed', on);
  }, []);
  return q;
}

// Mirrors store/pdf-quality.ts's PDF_QUALITY_LABELS / pdfQualityDescription —
// kept local (rather than exported from the store) so this card can translate
// them; the numbers still come straight from getPdfQualityConfig so they
// cannot drift from the store's own config.
const QUALITY_LABELS: Record<PdfRenderQuality, MessageRef> = {
  max: msg('pdfQuality.preset.max.label', 'Quality'),
  high: msg('pdfQuality.preset.high.label', 'Balanced'),
  medium: msg('pdfQuality.preset.medium.label', 'Fast'),
  low: msg('pdfQuality.preset.low.label', 'Fastest'),
};

function qualityDescription(q: PdfRenderQuality, t: ReturnType<typeof useT>): string {
  const c = getPdfQualityConfig(q);
  switch (q) {
    case 'max':
      return t('pdfQuality.preset.max.description', 'Sharpest while moving (page up to {dim} px) and neighbouring pages kept sharp. Most memory. Every preset is sharp once the view stops.', { dim: c.maxCanvasDim });
    case 'high':
      return t('pdfQuality.preset.high.description', 'Sharp while moving up to about {zoom}× zoom; a neighbouring page sharpens as it comes into view. Sharp at any zoom once the view stops.', { zoom: Math.round(c.maxCanvasDim / 2000) });
    case 'medium':
      return t('pdfQuality.preset.medium.description', 'Lighter while moving; neighbouring pages lighter. Sharp at any zoom once the view stops. For tablets and integrated GPUs.');
    case 'low':
      return t('pdfQuality.preset.low.description', 'Lightest while moving; least memory and battery. Sharp at any zoom once the view stops.');
  }
}

export function PdfQualityCard() {
  const t = useT();
  const q = usePdfQuality();
  const cfg = getPdfQualityConfig(q);
  return (
    <div className="ui-scale-full home-quality-card" data-testid="pdf-quality-card">
      <div className="ui-scale-full-label">
        <span>{t('pdfQuality.title', 'PDF quality')}</span>
        <span className="ui-scale-full-readout" translate="no"
              title={t('pdfQuality.readout.title', 'Sharpest zoom and the cache this preset allows on this device')}>
          {t('pdfQuality.readout.value', '{tier}× · {mp} MP', { tier: cfg.maxMainTier, mp: Math.round(cfg.cacheMaxPixels / 1e6) })}
        </span>
      </div>
      <div className="home-quality-buttons" role="radiogroup" aria-label={t('pdfQuality.radiogroup.ariaLabel', 'PDF quality preset')}>
        {PDF_RENDER_QUALITY_OPTIONS.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={q === id}
            className={`home-quality-btn${q === id ? ' active' : ''}`}
            data-testid={`pdf-quality-${id}`}
            onClick={() => setPdfQuality(id)}
            title={qualityDescription(id, t)}
          >
            {t(QUALITY_LABELS[id])}
          </button>
        ))}
      </div>
      <div className="ui-scale-full-hint"><span>{qualityDescription(q, t)}</span></div>
    </div>
  );
}
