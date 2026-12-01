import { useState } from 'react';
import type { Action, StoreState } from '../game/store';
import { NetworkGraph } from './NetworkGraph';
import { ControlPanel } from './ControlPanel';
import { BottomPanel } from './BottomPanel';
import { ResourceStrip } from './TopBar';
import { useT } from '../i18n';

export function PlanningScreen({ store, dispatch }: { store: StoreState; dispatch: (action: Action) => void }) {
  const t = useT();
  const side = store.phase.kind === 'planning' ? store.phase.side : 'terrorist';
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>('A1');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const selection = { selectedTransactionId, onSelectTransaction: setSelectedTransactionId, selectedAgentId, onSelectAgent: setSelectedAgentId, selectedLeadId, onSelectLead: setSelectedLeadId };
  return <div className={`planning ${side}`}>
    <ResourceStrip store={store} />
    <div className="planning-heading"><div><span className="eyebrow">{side === 'terrorist' ? t('SPONSOR NETWORK · FULL VISIBILITY') : t('CORPORATE NETWORK · INCOMPLETE INTELLIGENCE')}</span><h1>{side === 'terrorist' ? t('Route the collective’s funds') : t('Trace the money—or cut it off')}</h1></div><p>{side === 'terrorist' ? t('Select a network and destination. The shortest valid route is calculated automatically.') : t('Select an analyst, assign observation, or act on a signal at that analyst’s institution.')}</p></div>
    <div className="planning-body"><div className="graph-wrap"><NetworkGraph store={store} {...selection} /><div className="graph-legend"><span><i className="bank-line" />{t('BANK ROUTE')}</span><span><i className="hawala-line" />{t('HAWALA ROUTE')}</span><span><i className="slow-line" />{t('SLOW ROUTE · +1 TURN')}</span></div></div><ControlPanel store={store} dispatch={dispatch} {...selection} /></div>
    <BottomPanel store={store} onSubmit={() => dispatch({ type: side === 'terrorist' ? 'submitTerrorist' : 'submitState' })} />
  </div>;
}
