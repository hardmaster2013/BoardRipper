import { useDatabank } from '../hooks/useDatabank';
import { ensureDatabaseEditorPanel } from '../store/dockview-api';
import { ResistorColorTool } from './tools/ResistorColorTool';
import { SmdResistorTool } from './tools/SmdResistorTool';
import { CapacitorTool } from './tools/CapacitorTool';
import { WorklistsTool } from './tools/WorklistsTool';
import { PartCompareTool } from './tools/PartCompareTool';
// Which tool is open lives outside this component so the board right-click can
// navigate straight to Part comparison. See `tools/tools-nav.ts`.
import { setActiveTool, useActiveTool, type ToolId } from './tools/tools-nav';
import { msg, type MessageRef } from '../i18n';
import { useT } from '../i18n/react';

const CALCULATORS: { id: ToolId; name: MessageRef; hint: MessageRef }[] = [
  { id: 'resistor', name: msg('tools.calculator.resistor.name', 'Resistor color-band'), hint: msg('tools.calculator.resistor.hint', '4 / 5 / 6-band to ohms') },
  { id: 'smd', name: msg('tools.calculator.smd.name', 'SMD resistor code'), hint: msg('tools.calculator.smd.hint', '103, 4R7, 01C to ohms') },
  { id: 'capacitor', name: msg('tools.calculator.capacitor.name', 'Capacitor converter'), hint: msg('tools.calculator.capacitor.hint', 'convert pF / nF / µF') },
];

/** Title shown in the back link for tools that are not calculators. */
const TOOL_TITLES: Record<ToolId, MessageRef> = {
  resistor: msg('tools.title.resistor', 'Resistor color-band'),
  smd: msg('tools.title.smd', 'SMD resistor code'),
  capacitor: msg('tools.title.capacitor', 'Capacitor converter'),
  worklists: msg('tools.title.worklists', 'Worklists'),
  partcompare: msg('tools.title.partcompare', 'Part comparison'),
};

export function ToolsPanel() {
  const t = useT();
  const activeTool = useActiveTool();
  const { backendAvailable } = useDatabank();

  if (activeTool) {
    return (
      <div className="tools-panel" data-testid="tools-panel">
        <button
          className="tools-back"
          data-testid="tools-back"
          onClick={() => setActiveTool(null)}
        >
          {t('tools.backLabel', '← Tools / {title}', { title: t(TOOL_TITLES[activeTool]) })}
        </button>
        <div className="tools-tool-body">
          {activeTool === 'resistor' && <ResistorColorTool />}
          {activeTool === 'smd' && <SmdResistorTool />}
          {activeTool === 'capacitor' && <CapacitorTool />}
          {activeTool === 'worklists' && <WorklistsTool />}
          {activeTool === 'partcompare' && <PartCompareTool />}
        </div>
      </div>
    );
  }

  return (
    <div className="tools-panel" data-testid="tools-panel">
      <div className="tools-group-label">{t('tools.group.calculators', 'Calculators')}</div>
      {CALCULATORS.map(c => (
        <button
          key={c.id}
          className="tools-entry"
          data-testid={`tools-entry-${c.id}`}
          onClick={() => setActiveTool(c.id)}
        >
          <span className="tools-entry-text">
            {t(c.name)}
            <small>{t(c.hint)}</small>
          </span>
        </button>
      ))}

      <div className="tools-group-label">{t('tools.group.workbench', 'Workbench')}</div>
      <button
        className="tools-entry"
        data-testid="tools-entry-partcompare"
        onClick={() => setActiveTool('partcompare')}
      >
        <span className="tools-entry-text">
          {t('tools.entry.partCompare.name', 'Part comparison')}
          <small>{t('tools.entry.partCompare.hint', "one component's pinout across two open boards")}</small>
        </span>
      </button>
      <button
        className="tools-entry"
        data-testid="tools-entry-worklists"
        onClick={() => setActiveTool('worklists')}
      >
        <span className="tools-entry-text">
          {t('tools.entry.worklists.name', 'Worklists')}
          <small>{t('tools.entry.worklists.hint', 'every worklist stored on this device')}</small>
        </span>
      </button>
      {backendAvailable && (
        <button
          className="tools-entry"
          data-testid="tools-entry-dbeditor"
          onClick={ensureDatabaseEditorPanel}
        >
          <span className="tools-entry-text">{t('tools.entry.dbEditor.name', 'Database Editor')}</span>
          <span className="tools-entry-status">{t('tools.entry.dbEditor.status', 'opens panel')}</span>
        </button>
      )}
      <div className="tools-entry tools-entry-soon" aria-disabled="true">
        <span className="tools-entry-text">{t('tools.entry.wiki.name', 'Wiki')}</span>
        <span className="tools-entry-status">{t('tools.entry.wiki.status', 'soon')}</span>
      </div>
    </div>
  );
}
