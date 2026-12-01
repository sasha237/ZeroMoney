import { useMemo, useState } from 'react';
import { OPERATIVE_IDS, RULES, currentNodeId, findRoute, getStateView, legDuration, nodeById, routeNetwork, type Network } from '@ftm/engine';
import { money, routeName } from '../game/format';
import type { Action, StoreState } from '../game/store';
import { useLang, useT } from '../i18n';
import { localizeEngineText } from '../i18n/engine';
import { useNodeName } from '../i18n/nodes';

function Events({ events, side }: { events: string[]; side: 'state' | 'terrorist' }) {
  const t = useT();
  const lang = useLang();
  return <details className="events-drawer"><summary>{t('EVENT LOG')} <span>{events.length}</span></summary><div className="events-list">{events.slice(-12).reverse().map((event, index) => <p key={`${index}-${event}`} className={side}>{localizeEngineText(event, lang)}</p>)}</div></details>;
}

function TerroristControls({ store, dispatch, selectedTransactionId, onSelectTransaction }: {
  store: StoreState;
  dispatch: (action: Action) => void;
  selectedTransactionId: string | null;
  onSelectTransaction: (id: string | null) => void;
}) {
  const t = useT();
  const name = useNodeName();
  const [network, setNetwork] = useState<Network>('bank');
  const [destination, setDestination] = useState<string>(OPERATIVE_IDS[0]);
  const [amount, setAmount] = useState(1000);
  const [courier, setCourier] = useState(false);
  const [rerouteDestination, setRerouteDestination] = useState<string>(OPERATIVE_IDS[0]);
  const draftFunds = store.game.availableFunds - store.terroristDraft.create.reduce((sum, order) => sum + order.amount, 0);
  const route = useMemo(() => findRoute(network, 'financier', destination), [network, destination]);
  const selected = store.game.transactions.find((transaction) => transaction.id === selectedTransactionId) ?? null;
  const pendingReroute = selected ? store.terroristDraft.reroute.find((order) => order.transactionId === selected.id) : null;
  const reroute = selected ? findRoute(routeNetwork(selected.route)!, currentNodeId(selected), rerouteDestination) : [];
  const selectedCourier = selected ? store.terroristDraft.couriers.includes(selected.id) : false;
  const currentIsBank = selected ? nodeById(currentNodeId(selected)).network === 'bank' && nodeById(selected.route[selected.legIndex + 1]!).network === 'bank' : false;
  const canCourier = selected && currentIsBank && !selected.courierLegs.includes(selected.legIndex);
  return <>
    <section className="control-section create-transfer">
      <div className="section-heading"><span>01</span><h3>{t('NEW TRANSFER')}</h3><small>{store.terroristDraft.create.length}/{RULES.maxNewTransactions}</small></div>
      <div className="segmented" role="group" aria-label={t('Transfer network')}><button className={network === 'bank' ? 'active bank' : ''} onClick={() => setNetwork('bank')}>{t('BANK')}</button><button className={network === 'hawala' ? 'active hawala' : ''} onClick={() => setNetwork('hawala')}>{t('HAWALA')}</button></div>
      <label>{t('DESTINATION')}<select value={destination} onChange={(event) => setDestination(event.target.value)}>{store.game.operatives.map((operative) => <option key={operative.id} value={operative.id}>{operative.name}{operative.leader ? ` · ${t('Collective leader')}` : ''} · {money(operative.funds)}</option>)}</select></label>
      <label>{t('AMOUNT')}<div className="money-input"><span>$</span><input type="number" min="1000" step="1000" value={amount} onChange={(event) => setAmount(Number(event.target.value))} /></div></label>
      {network === 'bank' && <label className="check-label"><input type="checkbox" checked={courier} onChange={(event) => setCourier(event.target.checked)} /> {t('Courier on first bank leg')} <span>−$500 / {t('+1 TURN')}</span></label>}
      <div className="route-preview"><span>{t('SHORTEST ROUTE')}</span><p>{routeName(route, name)}</p></div>
      <button className="panel-btn terrorist" disabled={store.terroristDraft.create.length >= RULES.maxNewTransactions || amount > draftFunds || amount < 1000 || amount % 1000 !== 0} onClick={() => dispatch({ type: 'addTransaction', order: { amount, route, courier } })}>{t('+ ADD TO ORDERS')}</button>
      <p className="available-after">{t('Unallocated:')} <strong>{money(draftFunds)}</strong></p>
      {store.terroristDraft.create.length > 0 && <div className="draft-list">{store.terroristDraft.create.map((order, index) => <div key={index}><span><strong>{money(order.amount)}</strong> → {name(order.route.at(-1)!)}{order.courier ? ` · ${t('Courier')}` : ''}</span><button aria-label={t('Remove draft transfer {index}', { index: index + 1 })} onClick={() => dispatch({ type: 'removeTransaction', index })}>×</button></div>)}</div>}
    </section>
    <section className="control-section active-transactions">
      <div className="section-heading"><span>02</span><h3>{t('ACTIVE FUNDS')}</h3><small>{store.game.transactions.length}</small></div>
      {store.game.transactions.length === 0 ? <p className="empty-copy">{t('No funds currently in the network.')}</p> : <div className="transaction-list">{store.game.transactions.map((transaction) => <button key={transaction.id} className={selectedTransactionId === transaction.id ? 'selected' : ''} onClick={() => onSelectTransaction(transaction.id)}><span><strong>{transaction.id}</strong> · {money(transaction.amount)}</span><small>{name(currentNodeId(transaction))} → {name(transaction.route.at(-1)!)}</small></button>)}</div>}
      {selected && <div className="transaction-detail"><div className="detail-title"><strong>{selected.id}</strong><button onClick={() => onSelectTransaction(null)}>×</button></div><dl><div><dt>{t('Current node')}</dt><dd>{name(currentNodeId(selected))}</dd></div><div><dt>{t('Current leg')}</dt><dd>{t('{count} turn(s)', { count: legDuration(selected) })}</dd></div><div><dt>{t('Delivery')}</dt><dd>{money(selected.amount)}</dd></div></dl><label>{t('REROUTE TO')}<select value={rerouteDestination} onChange={(event) => setRerouteDestination(event.target.value)}>{OPERATIVE_IDS.map((id) => <option key={id} value={id}>{name(id)}</option>)}</select></label><button className="panel-btn subtle" disabled={reroute.length === 0} onClick={() => dispatch({ type: 'addReroute', order: { transactionId: selected.id, route: reroute } })}>{pendingReroute ? t('UPDATE REROUTE') : t('REROUTE VIA SHORTEST PATH')}</button>{pendingReroute && <p className="pending-note">{t('Reroute queued')} · <button onClick={() => dispatch({ type: 'removeReroute', transactionId: selected.id })}>{t('cancel')}</button></p>}{canCourier && <button className={`panel-btn ${selectedCourier ? 'danger' : 'subtle'}`} disabled={selected.amount < 1000} onClick={() => dispatch({ type: 'toggleCourier', transactionId: selected.id })}>{selectedCourier ? t('CANCEL COURIER') : t('HIRE COURIER · $500 / +1 TURN')}</button>}</div>}
    </section>
    <Events events={store.game.terroristEvents} side="terrorist" />
  </>;
}

function StateControls({ store, dispatch, selectedAgentId, onSelectAgent, selectedLeadId, onSelectLead }: {
  store: StoreState;
  dispatch: (action: Action) => void;
  selectedAgentId: string | null;
  onSelectAgent: (id: string) => void;
  selectedLeadId: string | null;
  onSelectLead: (id: string | null) => void;
}) {
  const t = useT();
  const name = useNodeName();
  const view = getStateView(store.game);
  const selected = view.agents.find((agent) => agent.id === selectedAgentId) ?? null;
  const selectedAssignment = selected ? store.stateDraft.actions.find((action) => action.agentId === selected.id) : null;
  const leads = selected ? view.leads.filter((lead) => lead.nodeId === selected.nodeId) : [];
  const selectedNode = selected ? nodeById(selected.nodeId) : null;
  const network = selectedNode?.network ?? null;
  const revealedOperatives = view.operatives.filter((operative) => operative.revealed);
  const assignmentLabel = (type: string) => type === 'observe' ? t('OBSERVE') : type === 'follow' ? t('TRACKING') : type === 'freeze' ? t('FREEZE') : t('LOCKDOWN');

  const accuse = (id: string, operativeName: string) => {
    if (window.confirm(t('Expose {name} as the collective leader? An incorrect identification immediately loses the game.', { name: operativeName }))) dispatch({ type: 'submitState', accusation: id });
  };
  return <>
    <section className="control-section agent-section">
      <div className="section-heading"><span>01</span><h3>{t('FIELD ANALYSTS')}</h3><small>{t('{count} READY', { count: view.agents.filter((agent) => agent.status === 'available' && !agent.follow).length })}</small></div>
      <div className="agent-grid">{view.agents.map((agent) => { const assignment = store.stateDraft.actions.find((action) => action.agentId === agent.id); return <button key={agent.id} className={`${selectedAgentId === agent.id ? 'selected ' : ''}${agent.status}${agent.follow ? ' tracking' : ''}`} onClick={() => onSelectAgent(agent.id)}><strong>{agent.id}</strong><span>{agent.follow ? t('TRACKING') : agent.status === 'occupied' ? t('OCCUPIED') : assignment ? assignmentLabel(assignment.type) : t('READY')}</span></button>; })}</div>
      {selected && selectedNode && <div className="agent-detail"><div className="agent-location"><span>{selected.id} · {selected.follow ? t('ACTIVE TRACE') : selected.status === 'occupied' ? t('OCCUPIED') : t('READY')}</span><strong>{name(selectedNode.id)}</strong><small>{network ? t('{network} INSTITUTION', { network: network === 'bank' ? t('BANK') : t('HAWALA') }) : ''}</small></div>{selected.status === 'available' && !selected.follow ? <>
        <button className={`panel-btn ${selectedAssignment?.type === 'observe' ? 'state' : 'subtle'}`} onClick={() => dispatch({ type: 'setAgentAction', action: { type: 'observe', agentId: selected.id } })}>{t('⌕ OBSERVE NEXT ARRIVALS')}</button>
        {network === 'hawala' && <button className={`panel-btn ${selectedAssignment?.type === 'lockdown' ? 'danger' : 'subtle'}`} disabled={view.leads.filter((lead) => lead.nodeId === selected.nodeId).length === 0} onClick={() => dispatch({ type: 'setAgentAction', action: { type: 'lockdown', agentId: selected.id } })}>{t('⊘ LOCK DOWN ALL SPOTTED SIGNALS')}</button>}
        {selectedAssignment && <button className="text-btn" onClick={() => dispatch({ type: 'clearAgentAction', agentId: selected.id })}>{t('Clear assignment')}</button>}
      </> : <p className="empty-copy">{selected.follow ? t('Following {network} funds automatically.', { network: selected.follow.kind === 'bank' ? t('BANK') : t('HAWALA') }) : t('Occupied from a freeze or lockdown; ready after the next resolution.')}</p>}</div>}
    </section>
    <section className="control-section signals-section">
      <div className="section-heading"><span>02</span><h3>{t('SPOTTED SIGNALS')}</h3><small>{t('{count} HERE', { count: leads.length })}</small></div>
      {!selected ? <p className="empty-copy">{t('Select an analyst to inspect local signals.')}</p> : leads.length === 0 ? <p className="empty-copy">{t('No spotted signals at {node}.', { node: selectedNode ? name(selectedNode.id) : '' })}</p> : <div className="signal-list">{leads.map((lead) => <div key={lead.id} className={selectedLeadId === lead.id ? 'selected' : ''} onClick={() => onSelectLead(lead.id)}><span><strong>{t('UNKNOWN')}</strong><b>{money(lead.amount)}</b></span>{selected?.status === 'available' && !selected.follow && <div><button onClick={() => dispatch({ type: 'setAgentAction', action: { type: 'follow', agentId: selected.id, leadId: lead.id } })}>{t('TRACE SIGNAL')}</button>{network === 'bank' && <button className="freeze" onClick={() => dispatch({ type: 'setAgentAction', action: { type: 'freeze', agentId: selected.id, leadId: lead.id } })}>{t('FREEZE')}</button>}</div>}</div>)}</div>}
      <p className="intel-tip">{t('Four signals at a node guarantee at least one real transfer.')}</p>
    </section>
    <section className="control-section accusation-section">
      <div className="section-heading"><span>03</span><h3>{t('EXPOSE LEADER')}</h3><small>{t('FINAL ACTION')}</small></div>
      {revealedOperatives.length === 0 ? <p className="empty-copy">{t('Trace money to a hacker to enable identification.')}</p> : <div className="accusation-list">{revealedOperatives.map((operative) => <button key={operative.id} onClick={() => accuse(operative.id, operative.name)}><span>{operative.name}</span><small>{t('EXPOSE')}</small></button>)}</div>}
    </section>
    <Events events={view.events} side="state" />
  </>;
}

export function ControlPanel(props: {
  store: StoreState;
  dispatch: (action: Action) => void;
  selectedTransactionId: string | null;
  onSelectTransaction: (id: string | null) => void;
  selectedAgentId: string | null;
  onSelectAgent: (id: string) => void;
  selectedLeadId: string | null;
  onSelectLead: (id: string | null) => void;
}) {
  const t = useT();
  const side = props.store.phase.kind === 'planning' ? props.store.phase.side : 'terrorist';
  return <aside className={`control-panel ${side}`}><div className="panel-header"><span className="eyebrow">{side === 'terrorist' ? t('COVERT OPERATIONS') : t('CORPORATE FINANCIAL INTELLIGENCE')}</span><h2>{side === 'terrorist' ? t('Funding console') : t('Investigation console')}</h2></div><div className="control-scroll">{side === 'terrorist' ? <TerroristControls {...props} /> : <StateControls {...props} />}</div></aside>;
}
