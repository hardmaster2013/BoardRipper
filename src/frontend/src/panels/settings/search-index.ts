/**
 * Static search index for the Settings panel.
 *
 * Each entry represents either a single control (`field` set — the Slider/
 * Toggle prop) or a section/subsection block (`field` undefined — used so
 * searches like "navigation" or "library" surface the whole block).
 *
 * Keep this in sync with the SettingsPanel JSX by hand. The dev console will
 * complain via `validateSearchIndex()` (see SettingsSearch.tsx) when a
 * rendered `<Slider field=...>` / `<Toggle field=...>` is missing from the
 * index.
 *
 * `label`/`tooltip` are `MessageRef`s (this is a plain .ts file with no
 * access to the `useT()` hook) — resolve them with `t(ref)` at render time
 * in the consuming component. Search matching itself (`entryMatches` below)
 * intentionally matches against the English source text (`ref.en`), not the
 * live-translated text: this file can't subscribe to language changes, so
 * matching the translated string would go stale after a language switch
 * without the query itself changing. `keywords` stay plain English search
 * synonyms — they're an aid to the matcher, not rendered to the user, so
 * they aren't translated.
 */

import type { SettingsTabId } from '../SettingsPanel';
import { msg, type MessageRef } from '../../i18n';

/** Section ids we route to. Mirrors the SectionId union in SettingsPanel +
 *  pseudo-ids for sections that don't use the main CollapsibleSection
 *  (Library Sync, OBD, Theme tab). */
export type SearchSectionId =
  | 'outline' | 'parts' | 'pins' | 'partTypeOverrides' | 'netColors'
  | 'selection' | 'boardOverlay' | 'netLines'
  | 'zoomLod' | 'navigation' | 'shortcuts'
  | 'performance' | 'pdf' | 'updates' | 'troubleshooting'
  | 'server' | 'dbinfo' | 'library-sync' | 'obd'
  | 'theme';

export interface IndexEntry {
  /** Slider/Toggle field name. Omit for section-level entries. */
  field?: string;
  tab: SettingsTabId;
  section: SearchSectionId;
  label: MessageRef;
  tooltip?: MessageRef;
  /** Extra synonyms / search terms not in label or tooltip. */
  keywords?: string[];
}

/** Helper for entries with no field (section / subsection rows). */
function S(tab: SettingsTabId, section: SearchSectionId, label: MessageRef, keywords?: string[]): IndexEntry {
  return { tab, section, label, keywords };
}
/** Helper for Slider/Toggle entries. */
function F(tab: SettingsTabId, section: SearchSectionId, field: string, label: MessageRef, tooltip?: MessageRef, keywords?: string[]): IndexEntry {
  return { tab, section, field, label, tooltip, keywords };
}

export const SETTINGS_INDEX: IndexEntry[] = [
  // ── THEME TAB ──────────────────────────────────────────────────────────
  S('theme', 'theme', msg('settingsIndex.theme.main.label', 'Theme')),
  S('theme', 'theme', msg('settingsIndex.theme.board.label', 'Board theme'), ['theme', 'colour set', 'color set']),
  S('theme', 'theme', msg('settingsIndex.theme.interfaceColors.label', 'Interface colours'), ['interface colors', 'ui colours']),
  S('theme', 'theme', msg('settingsIndex.theme.accent.label', 'Accent'), ['focus color', 'active state', 'pill color', '--accent']),
  S('theme', 'theme', msg('settingsIndex.theme.background.label', 'Background'), ['canvas background', '--bg-primary']),
  S('theme', 'theme', msg('settingsIndex.theme.chrome.label', 'Chrome'), ['toolbar', 'status bar', 'tab strip', '--bg-tertiary']),
  S('theme', 'theme', msg('settingsIndex.theme.language.label', 'Language'), ['interface language', 'sprache', 'deutsch', 'german', 'chinese', '中文', '语言', 'russian', 'русский', 'язык', 'locale', 'translation']),
  S('theme', 'theme', msg('settingsIndex.theme.sidebarNavigation.label', 'Sidebar navigation'), ['activity rail', 'icon rail', 'sidebar tabs', 'text tabs', 'captions', 'hide sidebar']),

  // ── BOARD TAB ──────────────────────────────────────────────────────────

  // Board Outline
  S('board', 'outline', msg('settingsIndex.outline.main.label', 'Board Outline'), ['outline', 'pcb edge']),
  F('board', 'outline', 'outlineWidth', msg('settingsIndex.outline.outlineWidth.label', 'Stroke Width'), msg('settingsIndex.outline.outlineWidth.tooltip', 'Thickness of the PCB board outline stroke (mils)')),
  F('board', 'outline', 'outlineAlpha', msg('settingsIndex.outline.outlineAlpha.label', 'Stroke Opacity'), msg('settingsIndex.outline.outlineAlpha.tooltip', 'Transparency of the board outline. 0 = invisible, 1 = fully opaque')),
  F('board', 'outline', 'boardFillAlpha', msg('settingsIndex.outline.boardFillAlpha.label', 'Board Fill'), msg('settingsIndex.outline.boardFillAlpha.tooltip', 'Semi-transparent fill inside the board outline. Helps distinguish the PCB area from the background')),
  F('board', 'outline', 'useMetadataBoardColor', msg('settingsIndex.outline.useMetadataBoardColor.label', 'Use board metadata color'),
    msg('settingsIndex.outline.useMetadataBoardColor.tooltip', 'When on, boards with a known PCB color (Apple → black, Dell → blue, etc.) render with that tint instead of the theme default. Boards without a metadata match silently fall back to the theme default. Intensity is the Board Fill slider above.'),
    ['metadata color', 'pcb color', 'apple black', 'dell blue']),

  // Parts / Components
  S('board', 'parts', msg('settingsIndex.parts.main.label', 'Parts / Components'), ['parts', 'components', 'chip']),
  F('board', 'parts', 'partBorderWidth', msg('settingsIndex.parts.partBorderWidth.label', 'Border Width'), msg('settingsIndex.parts.partBorderWidth.tooltip', 'Thickness of component border outlines (mils). Always at least 1px on screen regardless of zoom')),
  F('board', 'parts', 'partBorderAlpha', msg('settingsIndex.parts.partBorderAlpha.label', 'Border Opacity'), msg('settingsIndex.parts.partBorderAlpha.tooltip', 'Transparency of component border outlines. 0 = invisible, 1 = fully opaque')),
  F('board', 'parts', 'partPadding', msg('settingsIndex.parts.partPadding.label', 'Padding'), msg('settingsIndex.parts.partPadding.tooltip', 'Extra space (mils) between component pins and the part border. Larger = more room around the IC/chip outline')),
  F('board', 'parts', 'partMinBodyRatio', msg('settingsIndex.parts.partMinBodyRatio.label', '2-Pin Body Ratio'), msg('settingsIndex.parts.partMinBodyRatio.tooltip', 'Short-axis to pin-distance ratio for 2-pin parts (resistors, capacitors). 0.333 = 1:3 proportion. 0 = use file data as-is')),
  F('board', 'parts', 'showComponentColors', msg('settingsIndex.parts.showComponentColors.label', 'Type colours (show)'), msg('settingsIndex.parts.showComponentColors.tooltip', 'Fill component bodies with colors based on their type prefix (R = resistor, C = capacitor, U = IC, etc.). Colors are configured in Part Type Overrides')),
  F('board', 'parts', 'componentFillAlpha', msg('settingsIndex.parts.componentFillAlpha.label', 'Type colours (fill opacity)'), msg('settingsIndex.parts.componentFillAlpha.tooltip', 'Transparency of the component type color fills. 0 = invisible, 1 = fully opaque')),
  F('board', 'parts', 'partLabelScale', msg('settingsIndex.parts.partLabelScale.label', 'Part names (size)'), msg('settingsIndex.parts.partLabelScale.tooltip', 'Multiplier on the auto-fit designator size; the same row shows or hides the names'), ['label', 'designator', 'size']),
  F('board', 'parts', 'showPartLabels', msg('settingsIndex.parts.showPartLabels.label', 'Part names (show)'), msg('settingsIndex.parts.showPartLabels.tooltip', 'Display component reference designators (e.g. U1, R100, C42) centered on each part'), ['refdes', 'designator', 'text', 'font']),
  F('board', 'parts', 'partLabelShadow', msg('settingsIndex.parts.partLabelShadow.label', 'Label Drop Shadow'), msg('settingsIndex.parts.partLabelShadow.tooltip', 'Add a dark shadow halo behind part labels for better readability against colored or busy backgrounds'), ['text shadow', 'label glow']),
  F('board', 'parts', 'autoMarkMechanical', msg('settingsIndex.parts.autoMarkMechanical.label', 'Hide Mechanical Fills'), msg('settingsIndex.parts.autoMarkMechanical.tooltip', 'Auto-detect EMI shields, heatsink frames and oversized through-hole connector shadows. Detected parts render without a body fill so smaller components beneath stay visible.'), ['shield', 'heatsink', 'mechanical']),
  F('board', 'parts', 'labelMinSize', msg('settingsIndex.parts.labelMinSize.label', 'Min Label Size'), msg('settingsIndex.parts.labelMinSize.tooltip', 'Minimum font size (board mils) for part / pin / net-name labels. Acts as a floor on the auto-computed size, so tiny components still get a readable label. Labels smaller than the Zoom LOD thresholds are still hidden.'),
    ['text size', 'font size', 'label size', 'minimum label', 'min text', 'small medium large', 'tier']),

  // Pins / Pads
  S('board', 'pins', msg('settingsIndex.pins.main.label', 'Pins / Pads'), ['pin', 'pad', 'pads', 'bga']),
  F('board', 'pins', 'pinMinRadius', msg('settingsIndex.pins.pinMinRadius.label', 'Min Radius'), msg('settingsIndex.pins.pinMinRadius.tooltip', 'Minimum pin circle radius (mils). All pins are rendered at least this size. Also the base size when Scale Factor = 0')),
  F('board', 'pins', 'pinMaxRadius', msg('settingsIndex.pins.pinMaxRadius.label', 'Max Radius'), msg('settingsIndex.pins.pinMaxRadius.tooltip', 'Maximum pin circle radius (mils). Caps the visual size of large pins. On dense parts (BGA), pins are auto-clamped smaller to avoid overlap')),
  F('board', 'pins', 'pinScaleFactor', msg('settingsIndex.pins.pinScaleFactor.label', 'Scale Factor'), msg('settingsIndex.pins.pinScaleFactor.tooltip', 'How much the file-specified pin radius affects rendered size. 0 = all pins identical (Min Radius). 1 = proportional to file data. >1 = exaggerated differences')),
  F('board', 'pins', 'pinAlpha', msg('settingsIndex.pins.pinAlpha.label', 'Fill Opacity'), msg('settingsIndex.pins.pinAlpha.tooltip', 'Fill transparency of pin circles and rectangular pads. 0 = invisible, 1 = fully opaque')),
  F('board', 'pins', 'pinNumberScale', msg('settingsIndex.pins.pinNumberScale.label', 'Pin numbers (size)'), msg('settingsIndex.pins.pinNumberScale.tooltip', 'Multiplier on the pin-number text size; the same row shows or hides the numbers'), ['label', 'size']),
  F('board', 'pins', 'showPinNumbers', msg('settingsIndex.pins.showPinNumbers.label', 'Pin numbers (show)'), msg('settingsIndex.pins.showPinNumbers.tooltip', 'Display pin number/name labels inside pin circles on multi-pin components (ICs, connectors). On BGA parts, numbers and net names alternate vertically to reduce overlap')),
  F('board', 'pins', 'netLabelScale', msg('settingsIndex.pins.netLabelScale.label', 'Net names (size)'), msg('settingsIndex.pins.netLabelScale.tooltip', 'Multiplier on the net-name text size on pins; the same row shows or hides the names'), ['label', 'size']),
  F('board', 'pins', 'showNetNames', msg('settingsIndex.pins.showNetNames.label', 'Net names (show)'), msg('settingsIndex.pins.showNetNames.tooltip', 'Display the net name on each pin (GND and NC are excluded — already colour-coded). Turn off to unclutter dense parts, or to leave the pin free for diode readings'), ['net', 'net name', 'label', 'signal', 'declutter']),
  F('board', 'pins', 'diodeValueScale', msg('settingsIndex.pins.diodeValueScale.label', 'Diode values (size)'), msg('settingsIndex.pins.diodeValueScale.tooltip', 'Multiplier on the on-pin diode reading size; the same row shows or hides the readings'), ['diode', 'size']),
  F('board', 'pins', 'showDiodeValues', msg('settingsIndex.pins.showDiodeValues.label', 'Diode values (show)'), msg('settingsIndex.pins.showDiodeValues.tooltip', 'Draw diode-mode reference readings on pins (XZZ-baked values + OpenBoardData). Only visible on boards that carry readings; also in the board sidebar View tab'), ['diode', 'voltage', 'reading', 'obd', 'measurement']),
  F('board', 'pins', 'diodeValuesOnly', msg('settingsIndex.pins.diodeValuesOnly.label', 'Diode Values Only'), msg('settingsIndex.pins.diodeValuesOnly.tooltip', 'While diode values are shown, hide pin numbers and net names board-wide so a pin carries nothing but its reading. Your Show Pin Numbers / Show Net Names settings are left untouched. Same as the third state of the diode button on the board overlay'), ['diode', 'only', 'declutter', 'diode mode', 'reading']),
  F('board', 'pins', 'showPin1Marker', msg('settingsIndex.pins.showPin1Marker.label', 'Pin 1 Marker'), msg('settingsIndex.pins.showPin1Marker.tooltip', 'Highlight pin 1 with red color and a triangle indicator on multi-pin parts'), ['triangle', 'red', 'orientation']),
  F('board', 'pins', 'pinNetLabelBg', msg('settingsIndex.pins.pinNetLabelBg.label', 'Pin Label Background'), msg('settingsIndex.pins.pinNetLabelBg.tooltip', 'Draw a dark background plate behind net name labels on circle pins. Improves readability when labels overflow beyond the pin area')),
  F('board', 'pins', 'twoPinNetLabelBg', msg('settingsIndex.pins.twoPinNetLabelBg.label', '2-Pin Label Background'), msg('settingsIndex.pins.twoPinNetLabelBg.tooltip', 'Draw a dark background plate behind net name labels on 2-pin rectangular pads')),
  F('board', 'pins', 'bgaLabelGapFactor', msg('settingsIndex.pins.bgaLabelGapFactor.label', 'BGA Label Gap'), msg('settingsIndex.pins.bgaLabelGapFactor.tooltip', 'Visible vertical gap between pin number and net name labels on dense BGA parts, as a fraction of pin radius. On BGAs, pin numbers and net names alternate above/below the pin center to avoid overlap.')),

  // Part properties
  S('board', 'partTypeOverrides', msg('settingsIndex.partTypeOverrides.main.label', 'Part properties'), ['part type', 'overrides', 'prefix']),
  F('board', 'partTypeOverrides', 'hierarchyDepth', msg('settingsIndex.partTypeOverrides.hierarchyDepth.label', 'Hierarchy Depth'), msg('settingsIndex.partTypeOverrides.hierarchyDepth.tooltip', 'How many hops the hierarchical (chain + adjacent) net-line mode follows through bridging parts. 1 = immediate neighbours; up to 4 follows longer series chains.'), ['chain', 'adjacent', 'propagation', 'hops']),
  S('board', 'partTypeOverrides', msg('settingsIndex.partTypeOverrides.overrides.label', 'Part Type Overrides'), ['part type', 'prefix', 'pad shape', 'body shape', 'fill color', 'hide', 'bridge']),

  // Pin Color Rules (was "Pin Colors by Net")
  S('board', 'netColors', msg('settingsIndex.netColors.main.label', 'Pin Color Rules'), ['net color', 'pin color', 'gnd', 'vcc', 'pp', 'rule', 'pattern']),
  S('board', 'netColors', msg('settingsIndex.netColors.defaultColor.label', 'Default pin color'), ['top side', 'bottom side', 'default color']),
  S('board', 'netColors', msg('settingsIndex.netColors.noConnectPatterns.label', 'No-Connect Patterns'), ['nc', 'no connect', 'nc_pad']),

  // Selection & Highlight
  S('board', 'selection', msg('settingsIndex.selection.main.label', 'Selection & Highlight'), ['highlight', 'selected', 'dim', 'glow']),
  F('board', 'selection', 'selectionWidth', msg('settingsIndex.selection.selectionWidth.label', 'Selection Border'), msg('settingsIndex.selection.selectionWidth.tooltip', 'Thickness of the selection outline in screen pixels — the same at every zoom level')),
  F('board', 'selection', 'selectionMinScreenPx', msg('settingsIndex.selection.selectionMinScreenPx.label', 'Selection Min Size'), msg('settingsIndex.selection.selectionMinScreenPx.tooltip', 'A selected part is never drawn smaller than this on screen (px): zoomed out the outline is padded to this size, zoomed in it sits exactly on the component border'), ['minimum', 'tiny', 'zoom', 'findable']),
  F('board', 'selection', 'selectionFillAlpha', msg('settingsIndex.selection.selectionFillAlpha.label', 'Selection Fill'), msg('settingsIndex.selection.selectionFillAlpha.tooltip', 'Brightness of the semi-transparent fill inside the selected component outline. 0 = no fill, higher = brighter')),
  F('board', 'selection', 'selectionPadding', msg('settingsIndex.selection.selectionPadding.label', 'Selection Padding'), msg('settingsIndex.selection.selectionPadding.tooltip', 'Extra gap (mils) between the component border and the selection outline. 0 = the outline is the border')),
  F('board', 'selection', 'netHighlightGrow', msg('settingsIndex.selection.netHighlightGrow.label', 'Net Highlight Ring'), msg('settingsIndex.selection.netHighlightGrow.tooltip', 'How much larger (mils) the yellow net highlight circle is compared to the pin circle. Creates a visible ring around each pin in the selected net')),
  F('board', 'selection', 'netHighlightAlpha', msg('settingsIndex.selection.netHighlightAlpha.label', 'Highlight Ring Opacity'), msg('settingsIndex.selection.netHighlightAlpha.tooltip', 'Opacity of the yellow highlight ring around pins in the selected net. Higher = more visible ring')),
  F('board', 'selection', 'dimOverlayAlpha', msg('settingsIndex.selection.dimOverlayAlpha.label', 'Dim Overlay Strength'), msg('settingsIndex.selection.dimOverlayAlpha.tooltip', 'Opacity of the black overlay that dims unselected areas when a net is highlighted. 0 = no dimming, higher = darker'), ['spotlight', 'darklight']),
  F('board', 'selection', 'ambientDim', msg('settingsIndex.selection.ambientDim.label', 'Ambient Dim'), msg('settingsIndex.selection.ambientDim.tooltip', 'Always dim the board even when nothing is selected. Hovering over a pin punches through the overlay to reveal its net. Useful for high-contrast inspection'), ['spotlight', 'always dim']),
  F('board', 'selection', 'showElevatedPartLabel', msg('settingsIndex.selection.showElevatedPartLabel.label', 'Floating Part Label'), msg('settingsIndex.selection.showElevatedPartLabel.tooltip', 'Show a large background-backed label above the selected component with its reference designator (e.g. U1)')),
  F('board', 'selection', 'showElevatedPinLabel', msg('settingsIndex.selection.showElevatedPinLabel.label', 'Floating Pin Label'), msg('settingsIndex.selection.showElevatedPinLabel.tooltip', 'Show a background-backed label above the selected pin with its pin number and net name')),

  // Board overlay
  S('board', 'boardOverlay', msg('settingsIndex.boardOverlay.main.label', 'Board overlay'), ['overlay', 'slot', 'pdf follow', 'scroll mode', 'fit board', 'hover info', 'net dim', 'net lines', 'ghosts', 'parts dropdown', 'nets dropdown']),
  S('board', 'boardOverlay', msg('settingsIndex.boardOverlay.selectionOverlay.label', 'Selection overlay'), ['selection name', 'big text']),
  S('board', 'boardOverlay', msg('settingsIndex.boardOverlay.partsOnSelect.label', 'Parts on select'), ['highlight', 'pan if offscreen', 'pan zoom fit']),
  S('board', 'boardOverlay', msg('settingsIndex.boardOverlay.netsOnSelect.label', 'Nets on select'), ['highlight', 'pan if offscreen', 'pan zoom fit']),
  S('board', 'boardOverlay', msg('settingsIndex.boardOverlay.searchAutoDim.label', 'Search auto dim'), ['auto dim', 'search']),
  S('board', 'boardOverlay', msg('settingsIndex.boardOverlay.overlayPosition.label', 'Overlay position'), ['left', 'center']),

  // Net Lines
  S('board', 'netLines', msg('settingsIndex.netLines.main.label', 'Net Lines'), ['net line', 'connection', 'route', 'trace']),
  S('board', 'netLines', msg('settingsIndex.netLines.lineColours.label', 'Line colours'), ['net color', 'adjacent color', 'primary color', 'chain color']),
  F('board', 'netLines', 'netLineWidth', msg('settingsIndex.netLines.netLineWidth.label', 'Line Width'), msg('settingsIndex.netLines.netLineWidth.tooltip', 'Thickness of the connection lines drawn between pins of the same net when a net is selected')),
  F('board', 'netLines', 'netLineAlpha', msg('settingsIndex.netLines.netLineAlpha.label', 'Line Opacity'), msg('settingsIndex.netLines.netLineAlpha.tooltip', 'Transparency of net connection lines. 0 = invisible, 1 = fully opaque')),
  F('board', 'netLines', 'netLineDashed', msg('settingsIndex.netLines.netLineDashed.label', 'Dashed (on/off)'), msg('settingsIndex.netLines.netLineDashed.tooltip', 'Draw net connection lines as dashed instead of solid. Easier to distinguish from board traces')),
  F('board', 'netLines', 'netLineDashLength', msg('settingsIndex.netLines.netLineDashLength.label', 'Dashed (dash length)'), msg('settingsIndex.netLines.netLineDashLength.tooltip', 'Length of each dash segment (screen pixels) in the dashed net line pattern')),
  F('board', 'netLines', 'netLinePulse', msg('settingsIndex.netLines.netLinePulse.label', 'Pulse Animation'), msg('settingsIndex.netLines.netLinePulse.tooltip', 'Animate net lines with a red traveling pulse effect, making the connection path easier to follow across the board')),

  // ── INPUT TAB ──────────────────────────────────────────────────────────

  // Zoom Level of Detail
  S('input', 'zoomLod', msg('settingsIndex.zoomLod.main.label', 'Zoom Level of Detail'), ['lod', 'level of detail', 'show labels', 'hide labels', 'zoom threshold']),
  F('input', 'zoomLod', 'labelMinScreenPx', msg('settingsIndex.zoomLod.labelMinScreenPx.label', 'Part Labels'), msg('settingsIndex.zoomLod.labelMinScreenPx.tooltip', 'Part name labels (R1, U1, C42) appear when they reach this many screen pixels. At 100% zoom a medium (8 mil) label = 8px. Set to 10 to hide them below 125% zoom.')),
  F('input', 'zoomLod', 'circleLabelMinScreenPx', msg('settingsIndex.zoomLod.circleLabelMinScreenPx.label', 'Pin Labels'), msg('settingsIndex.zoomLod.circleLabelMinScreenPx.tooltip', 'Pin numbers and net names on ICs/BGAs appear when they reach this many screen pixels. At 100% zoom a 6-mil pin label = 6px.')),
  F('input', 'zoomLod', 'twoPinLabelMinScreenPx', msg('settingsIndex.zoomLod.twoPinLabelMinScreenPx.label', '2-Pin Net Names'), msg('settingsIndex.zoomLod.twoPinLabelMinScreenPx.tooltip', 'Net names on resistors/capacitors (2-pin parts) appear when they reach this many screen pixels.')),
  F('input', 'zoomLod', 'labelHideThreshold', msg('settingsIndex.zoomLod.labelHideThreshold.label', 'Label Cull (mils)'), msg('settingsIndex.zoomLod.labelHideThreshold.tooltip', 'Labels smaller than this (in board mils) are permanently removed from the scene — never drawn at any zoom. Saves GPU memory on dense boards.')),
  F('input', 'zoomLod', 'labelZoomHide', msg('settingsIndex.zoomLod.labelZoomHide.label', 'Global Zoom Floor'), msg('settingsIndex.zoomLod.labelZoomHide.tooltip', 'Hard minimum zoom level to show ANY text. 0 = disabled. All labels vanish below this zoom level.')),
  F('input', 'zoomLod', 'selectedLabelMinPx', msg('settingsIndex.zoomLod.selectedLabelMinPx.label', 'Selected Part Labels'), msg('settingsIndex.zoomLod.selectedLabelMinPx.tooltip', 'The selected part\'s labels never render smaller than this many screen pixels while selected (Text fast mode). 0 = scale naturally.')),

  // Navigation
  S('input', 'navigation', msg('settingsIndex.navigation.main.label', 'Navigation'), ['scroll', 'pan', 'zoom', 'wheel', 'drag', 'pinch']),
  S('input', 'navigation', msg('settingsIndex.navigation.gestureSetup.label', 'Interactive gesture setup'), ['welcome', 'wizard', 'first run', 'gesture', 're-run setup']),
  S('input', 'navigation', msg('settingsIndex.navigation.scrollWheelBehavior.label', 'Scroll wheel behavior'), ['scroll', 'wheel', 'pan', 'zoom', 'bindings', 'shift', 'ctrl', 'cmd', 'horizontal', 'macos']),
  S('input', 'navigation', msg('settingsIndex.navigation.dragBehavior.label', 'Trackpad/Mouse drag behavior'), ['drag', 'left drag', 'pan', 'zoom', 'shift drag']),
  S('input', 'navigation', msg('settingsIndex.navigation.keyboardPanZoom.label', 'Keyboard pan / zoom'), ['wsad', 'arrow keys', 'keyboard']),
  F('input', 'navigation', 'wheelDetection', msg('settingsIndex.navigation.wheelDetection.label', 'Mouse wheel detection'), msg('settingsIndex.navigation.wheelDetection.tooltip', 'When scroll is set to pan, classic mouse-wheel events override to zoom instead — avoids jerky pan with a physical scroll wheel. Trackpads and fine-grained wheels are unaffected.')),
  F('input', 'navigation', 'keyboardPanFraction', msg('settingsIndex.navigation.keyboardPanFraction.label', 'Keyboard Pan Step'), msg('settingsIndex.navigation.keyboardPanFraction.tooltip', 'Fraction of screen dimension panned per WSAD or Alt+Arrow keypress. Default: 10% of screen width/height per press.')),
  F('input', 'navigation', 'keyboardZoomDelta', msg('settingsIndex.navigation.keyboardZoomDelta.label', 'Keyboard Zoom Step'), msg('settingsIndex.navigation.keyboardZoomDelta.tooltip', 'Raw zoom delta per Shift+W / Shift+S keypress. Applies to both board and PDF.')),
  F('input', 'navigation', 'wheelSmooth', msg('settingsIndex.navigation.wheelSmooth.label', 'Wheel Smoothing'), msg('settingsIndex.navigation.wheelSmooth.tooltip', 'Mouse wheel zoom smoothness. 1 = instant snap, higher = smoother animated zoom. Default: 5')),
  F('input', 'navigation', 'fitPadding', msg('settingsIndex.navigation.fitPadding.label', 'Fit Padding'), msg('settingsIndex.navigation.fitPadding.tooltip', 'Extra padding (screen pixels) added when fitting the board to the viewport (Fit to Screen, double-click zoom). Prevents the board from touching viewport edges')),
  F('input', 'navigation', 'navTargetSize', msg('settingsIndex.navigation.navTargetSize.label', 'Component Size'), msg('settingsIndex.navigation.navTargetSize.tooltip', 'Target on-screen size of a component after navigating to it from search / NetList / Worklist. Expressed as a fraction of the smaller viewport dimension. Default 0.25 (~25%).'), ['navigate to', 'zoom on click']),
  F('input', 'navigation', 'navZoomMode', msg('settingsIndex.navigation.navZoomMode.label', 'Zoom Mode'), msg('settingsIndex.navigation.navZoomMode.tooltip', 'How navigation should treat zoom level: Auto / Keep / Always.'), ['auto keep always', 'navigation zoom']),
  F('input', 'navigation', 'disableInertia', msg('settingsIndex.navigation.disableInertia.label', 'Inertia'), msg('settingsIndex.navigation.disableInertia.tooltip', 'Continue panning with momentum after releasing a drag gesture.'), ['momentum', 'glide']),
  F('input', 'navigation', 'clickThreshold', msg('settingsIndex.navigation.clickThreshold.label', 'Pin Click Radius'), msg('settingsIndex.navigation.clickThreshold.tooltip', 'Maximum distance (screen pixels) from a pin center that counts as a click on that pin. Larger = easier to click small or densely packed pins')),

  // Shortcuts
  S('input', 'shortcuts', msg('settingsIndex.shortcuts.main.label', 'Keyboard Shortcuts'), ['keybind', 'shortcut', 'hotkey']),

  // ── SYSTEM TAB ─────────────────────────────────────────────────────────

  // Performance & Debug
  S('system', 'performance', msg('settingsIndex.performance.main.label', 'Performance & Debug'), ['perf', 'fps', 'debug']),
  F('system', 'performance', 'showPerfOverlay', msg('settingsIndex.performance.showPerfOverlay.label', 'Show Perf Overlay'), msg('settingsIndex.performance.showPerfOverlay.tooltip', 'Show per-phase frame-time stats (frame / lod / sel / net / gpu) on each board panel. Same toggle as the small "i" button at the bottom-left of a panel')),
  F('system', 'performance', 'textFastMode', msg('settingsIndex.performance.textFastMode.label', 'Text fast mode (experimental)'), msg('settingsIndex.performance.textFastMode.tooltip', 'Draw board text on a 2D overlay instead of in-scene text objects — faster on dense boards. Experimental: report rendering glitches.')),
  F('system', 'performance', 'smoothZoom', msg('settingsIndex.performance.smoothZoom.label', 'Smooth wheel zoom'), msg('settingsIndex.performance.smoothZoom.tooltip', 'Animated cursor-anchored zoom')),
  F('system', 'performance', 'cap60Fps', msg('settingsIndex.performance.cap60Fps.label', 'Cap to 60 FPS'), msg('settingsIndex.performance.cap60Fps.tooltip', 'Limit the renderer to 60 frames per second. Disable to let the ticker run at the display refresh rate (120/144/240 Hz) — smoother but more CPU/GPU work')),
  F('system', 'performance', 'boardAntialiasing', msg('settingsIndex.performance.boardAntialiasing.label', 'Edge smoothing (MSAA)'), msg('settingsIndex.performance.boardAntialiasing.tooltip', 'Multisampled rendering for the board. Keep it on; thin lines break into jaggies without it. Off saves GPU work. Takes effect when a board panel is next opened')),
  F('system', 'performance', 'twoFingerRotate', msg('settingsIndex.performance.twoFingerRotate.label', 'Two-finger rotation'), msg('settingsIndex.performance.twoFingerRotate.tooltip', 'On a touch screen, turning two fingers turns the board about the point between them. Starts locked: a turn past 24° unlocks, a two-finger double-tap locks again. Angle kept on lift, snapped to a right angle within 10°')),
  F('system', 'performance', 'rotateUnlockDeg', msg('settingsIndex.performance.rotateUnlockDeg.label', 'Rotation unlock angle'), msg('settingsIndex.performance.rotateUnlockDeg.tooltip', 'While two-finger rotation is locked, the fingers must turn this far before it unlocks. Default 24°')),
  F('system', 'performance', 'rotateSnapDeg', msg('settingsIndex.performance.rotateSnapDeg.label', 'Rotation snap window'), msg('settingsIndex.performance.rotateSnapDeg.tooltip', 'A two-finger rotation ending within this many degrees of 0/90/180/270 snaps to that right angle; 0 never snaps. Default 10°')),
  F('system', 'performance', 'boardResolutionCap', msg('settingsIndex.performance.boardResolutionCap.label', 'Render resolution limit'), msg('settingsIndex.performance.boardResolutionCap.tooltip', 'Ceiling on the board render resolution; 0 = none. Lower is faster on an older tablet or laptop. Set by the Board quality preset'), ['quality', 'preset', 'ipad', 'slow', 'fps']),
  F('system', 'performance', 'traceCorners', msg('settingsIndex.performance.traceCorners.label', 'Simple trace corners'), msg('settingsIndex.performance.traceCorners.tooltip', 'Bevelled bends and square ends instead of rounded ones: about half the trace geometry. Set by the Board quality preset'), ['quality', 'preset', 'traces']),
  F('system', 'performance', 'touchPerformanceMode', msg('settingsIndex.performance.touchPerformanceMode.label', 'Touch device performance mode'), msg('settingsIndex.performance.touchPerformanceMode.tooltip', 'On a tablet: 60 FPS cap and a 1.5× render resolution ceiling for the board; edge smoothing stays on. Board text keeps full resolution. No effect on a mouse or trackpad machine')),
  F('system', 'performance', 'labelAtlasResolution', msg('settingsIndex.performance.labelAtlasResolution.label', 'Label Atlas Resolution'), msg('settingsIndex.performance.labelAtlasResolution.tooltip', 'Pixel multiplier for the BitmapFont atlases used by pin/net/part labels. Higher = sharper labels at deep zoom; texture memory grows ~quadratically. Default 8. Triggers a scene rebuild.')),
  F('system', 'performance', 'hideTextDuringZoom', msg('settingsIndex.performance.hideTextDuringZoom.label', 'Hide Text During Zoom'), msg('settingsIndex.performance.hideTextDuringZoom.tooltip', 'Temporarily hide all text labels while zooming or panning for smoother performance. Labels reappear when interaction stops')),
  F('system', 'performance', 'showPadVertices', msg('settingsIndex.performance.showPadVertices.label', '[Debug] Pad Vertex Crosshairs'), msg('settingsIndex.performance.showPadVertices.tooltip', 'Draw magenta crosshair markers at each pin\'s exact coordinate from the board file. Useful for verifying parser accuracy')),
  F('system', 'performance', 'showVertexNumbers', msg('settingsIndex.performance.showVertexNumbers.label', '[Debug] Outline Vertex Numbers'), msg('settingsIndex.performance.showVertexNumbers.tooltip', 'Show numbered markers at each board outline vertex. Yellow = unique, orange = duplicate coordinates. Works for all board formats')),

  // PDF Viewer
  S('system', 'pdf', msg('settingsIndex.pdf.main.label', 'PDF Viewer'), ['pdf', 'pdfjs', 'schematic']),
  S('system', 'pdf', msg('settingsIndex.pdf.renderQuality.label', 'Render quality'), ['quality', 'max high medium low']),
  S('system', 'pdf', msg('settingsIndex.pdf.renderMode.label', 'Render mode'), ['render mode', 'auto', 'standard', 'always tile']),
  S('system', 'pdf', msg('settingsIndex.pdf.watermarkFilter.label', 'Watermark filter'), ['watermark', 'vinafix', 'chinafix', 'erase']),
  S('system', 'pdf', msg('settingsIndex.pdf.navigation.label', 'PDF Navigation'), ['pdf nav', 'inertia']),
  F('system', 'pdf', 'pdfEnableBoundaries', msg('settingsIndex.pdf.pdfEnableBoundaries.label', 'Pan Boundaries'), msg('settingsIndex.pdf.pdfEnableBoundaries.tooltip', 'Clamp PDF pan to page edges: prevents scrolling off the document at the first/last page and centers horizontally when the page fits the viewport.'), ['pdf pan', 'clamp']),
  S('system', 'pdf', msg('settingsIndex.pdf.shortcuts.label', 'PDF Shortcuts')),
  S('system', 'pdf', msg('settingsIndex.pdf.scrollWheelBehavior.label', 'PDF Scroll wheel behavior'), ['pdf scroll', 'pdf wheel', 'pdf bindings']),

  // ── LIBRARY TAB ────────────────────────────────────────────────────────

  // Scanning & Indexing
  S('library', 'server', msg('settingsIndex.server.main.label', 'Scanning & Indexing'), ['library', 'folder', 'scan', 'index', 'rescan']),
  S('library', 'server', msg('settingsIndex.server.libraryFolder.label', 'Library Folder'), ['library path', 'docker mount']),
  S('library', 'server', msg('settingsIndex.server.autoScanOnStartup.label', 'Auto-scan on startup')),
  S('library', 'server', msg('settingsIndex.server.autoLoadBoundPdfs.label', 'Auto-load bound PDFs'), ['auto pdf', 'open pdf on board']),
  S('library', 'server', msg('settingsIndex.server.recentHistoryDepth.label', 'Recent history depth'), ['history', 'recent files']),
  S('library', 'server', msg('settingsIndex.server.clearRecentHistory.label', 'Clear recent history')),

  // Database info (split out of Scanning & Indexing)
  S('library', 'dbinfo', msg('settingsIndex.dbinfo.main.label', 'Database info'), ['db stats', 'file count', 'index status', 'database']),
  S('library', 'dbinfo', msg('settingsIndex.dbinfo.openDatabaseEditor.label', 'Open Database Editor')),
  S('library', 'dbinfo', msg('settingsIndex.dbinfo.findDuplicates.label', 'Find duplicates'), ['dedup', 'duplicates', 'duplicate detection']),
  S('library', 'dbinfo', msg('settingsIndex.dbinfo.resetPdfText.label', 'Reset PDF Text'), ['reset pdf index', 'wipe pdf']),
  S('library', 'dbinfo', msg('settingsIndex.dbinfo.resetDatabase.label', 'Reset Database'), ['wipe', 'reset all']),

  // Library Sync (standalone collapsible)
  S('library', 'library-sync', msg('settingsIndex.librarySync.main.label', 'Library Sync'), ['webdav', 'copyparty', 'mirror', 'sync']),
  S('library', 'library-sync', msg('settingsIndex.librarySync.syncConfig.label', 'Sync config'), ['url', 'schedule', 'target', 'enabled']),
  S('library', 'library-sync', msg('settingsIndex.librarySync.syncProgress.label', 'Sync progress'), ['running', 'transferring']),
  S('library', 'library-sync', msg('settingsIndex.librarySync.syncErrors.label', 'Sync errors'), ['failed', 'error log']),
  S('library', 'library-sync', msg('settingsIndex.librarySync.indexingStatus.label', 'Indexing status'), ['scan', 'pdf index']),

  // ── SYSTEM TAB (continued) ─────────────────────────────────────────────

  // Software update (standalone collapsible, moved from Library Sync)
  S('system', 'updates', msg('settingsIndex.updates.main.label', 'Software update'), ['boardripper update', 'self-update', 'check now', 'version', 'upgrade']),
  S('system', 'updates', msg('settingsIndex.updates.dropToUpdateRecovery.label', 'Drop-to-update recovery'), ['update bundle', 'offline update', 'brupdate', 'drag and drop update']),

  // Troubleshooting (standalone collapsible — cache/render resets)
  S('system', 'troubleshooting', msg('settingsIndex.troubleshooting.main.label', 'Troubleshooting'), ['cache', 'reset caches', 'restart render', 'reset pdf caches', 'clear cache', 'indexeddb', 'reset settings', 'reset all', 'local settings', 'defaults', 'factory reset', 'clear settings', 'localstorage']),

  // OpenBoardData (standalone collapsible)
  S('library', 'obd', msg('settingsIndex.obd.main.label', 'OpenBoardData'), ['obd', 'diagnostic', 'voltage', 'diode', 'resistance', 'measurements']),
  S('library', 'obd', msg('settingsIndex.obd.syncObdIndex.label', 'Sync OBD index')),
  S('library', 'obd', msg('settingsIndex.obd.deleteAllObdData.label', 'Delete all OBD data'), ['wipe obd', 'reset obd']),
];

// ──────────────────────────────────────────────────────────────────────────

export interface MatchResult {
  /** Slider/Toggle field names whose entry matched. These get highlighted. */
  fieldMatches: Set<string>;
  /** Section ids that were matched directly (via section-level entries OR
   *  containment of any field match). Sections in this set should be visible
   *  in the rendered panel. */
  sectionMatches: Set<SearchSectionId>;
  /** Sections matched by section-level entries only (no specific field).
   *  When the user types "navigation", we want to show ALL controls in the
   *  Navigation section, not hide everything except matching sliders.
   *  Slider/Toggle filtering checks this set to decide whether to show
   *  itself unconditionally inside a whole-section match. */
  wholeSectionMatches: Set<SearchSectionId>;
  /** Match count per tab (used for the tab-pill badges). */
  perTabCount: Map<SettingsTabId, number>;
  /** Total entries matched. */
  total: number;
}

const EMPTY_RESULT: MatchResult = {
  fieldMatches: new Set(),
  sectionMatches: new Set(),
  wholeSectionMatches: new Set(),
  perTabCount: new Map(),
  total: 0,
};

function normalize(s: string): string {
  return s.toLowerCase();
}

function entryMatches(e: IndexEntry, tokens: string[]): boolean {
  // Matches against the English source text (not the live-translated
  // string) — see the file header comment for why.
  const haystack = normalize(
    e.label.en + ' ' + (e.tooltip?.en ?? '') + ' ' + (e.keywords?.join(' ') ?? '')
  );
  for (const tok of tokens) {
    if (!haystack.includes(tok)) return false;
  }
  return true;
}

export function searchSettings(query: string): MatchResult {
  const q = query.trim();
  if (!q) return EMPTY_RESULT;
  const tokens = normalize(q).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return EMPTY_RESULT;

  const fieldMatches = new Set<string>();
  const sectionMatches = new Set<SearchSectionId>();
  const wholeSectionMatches = new Set<SearchSectionId>();
  const perTabCount = new Map<SettingsTabId, number>();
  let total = 0;

  for (const e of SETTINGS_INDEX) {
    if (!entryMatches(e, tokens)) continue;
    total++;
    perTabCount.set(e.tab, (perTabCount.get(e.tab) ?? 0) + 1);
    sectionMatches.add(e.section);
    if (e.field) {
      fieldMatches.add(e.field);
    } else {
      wholeSectionMatches.add(e.section);
    }
  }

  return { fieldMatches, sectionMatches, wholeSectionMatches, perTabCount, total };
}

/** Build a quick map field → entry for dev-time validation + section lookup. */
const FIELD_TO_ENTRY: Map<string, IndexEntry> = (() => {
  const m = new Map<string, IndexEntry>();
  for (const e of SETTINGS_INDEX) {
    if (e.field) m.set(e.field, e);
  }
  return m;
})();

/** Returns true when the given Slider/Toggle field appears in the index. */
export function hasIndexEntryFor(field: string): boolean {
  return FIELD_TO_ENTRY.has(field);
}

/** Look up which section a Slider/Toggle field lives in. Returns undefined
 *  when the field isn't in the index (during a drift window before the
 *  index gets updated). */
export function getSectionForField(field: string): SearchSectionId | undefined {
  return FIELD_TO_ENTRY.get(field)?.section;
}
