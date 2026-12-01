import { EDGES, NODES, currentNodeId, getStateView, nodeById, type GameState } from '@ftm/engine';
import { shortMoney } from '../game/format';
import type { StoreState } from '../game/store';
import { useT } from '../i18n';
import { useNodeName } from '../i18n/nodes';

const dimensions = (kind: string) => kind === 'institution' ? { w: 176, h: 68 } : kind === 'operative' ? { w: 126, h: 88 } : { w: 104, h: 104 };

function InstitutionIcon({ x, y, network }: { x: number; y: number; network: string }) {
  if (network === 'hawala') return <g className="node-icon hawala"><path d={`M${x - 9} ${y} h18 M${x} ${y - 9} v18`} /><circle cx={x} cy={y} r="12" /></g>;
  return <g className="node-icon bank"><path d={`M${x - 12} ${y - 6} L${x} ${y - 14} L${x + 12} ${y - 6} Z M${x - 10} ${y - 3} h20 M${x - 8} ${y - 3} v13 M${x} ${y - 3} v13 M${x + 8} ${y - 3} v13 M${x - 13} ${y + 11} h26`} /></g>;
}

export function NetworkGraph({ store, selectedTransactionId, onSelectTransaction, selectedAgentId, onSelectAgent, selectedLeadId, onSelectLead }: {
  store: StoreState;
  selectedTransactionId: string | null;
  onSelectTransaction: (id: string | null) => void;
  selectedAgentId: string | null;
  onSelectAgent: (id: string) => void;
  selectedLeadId: string | null;
  onSelectLead: (id: string | null) => void;
}) {
  const t = useT();
  const name = useNodeName();
  const side = store.phase.kind === 'planning' ? store.phase.side : 'terrorist';
  const stateView = getStateView(store.game);
  const visible = side === 'terrorist' ? new Set(NODES.map((node) => node.id)) : new Set(stateView.revealedNodes);
  const edges = EDGES.filter((edge) => visible.has(edge.from) && visible.has(edge.to));
  const draftRoutes = side === 'terrorist' ? store.terroristDraft.create.map((order) => order.route) : [];
  const draftEdges = new Set(draftRoutes.flatMap((route) => route.slice(0, -1).map((id, index) => `${id}->${route[index + 1]}`)));
  const transactionsByNode = new Map<string, GameState['transactions']>();
  if (side === 'terrorist') {
    for (const transaction of store.game.transactions) {
      const id = currentNodeId(transaction);
      transactionsByNode.set(id, [...(transactionsByNode.get(id) ?? []), transaction]);
    }
  }
  const leadsByNode = new Map<string, typeof stateView.leads>();
  if (side === 'state') {
    for (const lead of stateView.leads) leadsByNode.set(lead.nodeId, [...(leadsByNode.get(lead.nodeId) ?? []), lead]);
  }

  return <svg className={`network-graph ${side}`} viewBox="0 0 1400 680" role="group" aria-label={t('{side} financial network', { side: t(side === 'state' ? 'Corporation' : 'Hackers') })}>
    <defs>
      <marker id="arrow-bank" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" /></marker>
      <marker id="arrow-hawala" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" /></marker>
      <radialGradient id="board-vignette"><stop offset="0%" stopColor="#18222d" stopOpacity=".55" /><stop offset="100%" stopColor="#0b0f14" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="1400" height="680" fill="url(#board-vignette)" />
    <g className="board-labels" aria-hidden="true"><text x="70" y="35">{t('SOURCE')}</text><text x="290" y="35">{t('LAYER 01 · HIGH NOISE')}</text><text x="650" y="35">{t('LAYER 02')}</text><text x="1000" y="35">{t('LAYER 03 · LOW NOISE')}</text><text x="1310" y="35">{t('COLLECTIVE')}</text></g>
    <g className="edges" aria-hidden="true">{edges.map((edge) => {
      const from = nodeById(edge.from);
      const to = nodeById(edge.to);
      const network = from.network ?? to.network ?? 'bank';
      const key = `${edge.from}->${edge.to}`;
      return <line key={key} x1={from.x} y1={from.y} x2={to.x} y2={to.y} className={`money-edge ${network}${edge.slow ? ' slow' : ''}${draftEdges.has(key) ? ' drafted' : ''}`} markerEnd={`url(#arrow-${network})`} />;
    })}</g>
    {NODES.filter((node) => visible.has(node.id)).map((node) => {
      const { w, h } = dimensions(node.kind);
      const operative = store.game.operatives.find((candidate) => candidate.id === node.id);
      const agents = side === 'state' ? stateView.agents.filter((agent) => agent.nodeId === node.id) : [];
      const transactions = transactionsByNode.get(node.id) ?? [];
      const leads = leadsByNode.get(node.id) ?? [];
      return <g key={node.id} className={`network-node ${node.kind} ${node.network ?? ''}${operative?.leader && side === 'terrorist' ? ' leader' : ''}`}>
        <title>{name(node.id)}{node.kind === 'institution' ? ` · ${node.network === 'bank' ? t('BANK') : t('HAWALA')}` : ''}</title>
        <rect x={node.x - w / 2} y={node.y - h / 2} width={w} height={h} rx={node.kind === 'financier' ? 52 : 10} className="node-box" />
        {node.kind === 'institution' && <InstitutionIcon x={node.x - 60} y={node.y} network={node.network!} />}
        {node.kind === 'financier' && <><circle cx={node.x} cy={node.y - 15} r="13" className="financier-icon" /><path d={`M${node.x - 24} ${node.y + 24} Q${node.x} ${node.y - 4} ${node.x + 24} ${node.y + 24}`} className="financier-icon" /></>}
        {node.kind === 'operative' && <><circle cx={node.x} cy={node.y - 20} r="9" className="operative-icon" /><path d={`M${node.x - 17} ${node.y + 5} Q${node.x} ${node.y - 14} ${node.x + 17} ${node.y + 5}`} className="operative-icon" /></>}
        <text x={node.x + (node.kind === 'institution' ? 12 : 0)} y={node.y + (node.kind === 'institution' ? -3 : node.kind === 'operative' ? 20 : 36)} className="node-title" textAnchor="middle">{name(node.id)}</text>
        {node.kind === 'institution' && <text x={node.x + 12} y={node.y + 17} className="node-subtitle" textAnchor="middle">{node.network === 'bank' ? t('BANK') : t('HAWALA')} · {node.column === 1 ? '70%' : node.column === 2 ? '35%' : '17%'} {t('NOISE')}</text>}
        {node.kind === 'operative' && <text x={node.x} y={node.y + 37} className="node-subtitle" textAnchor="middle">{side === 'terrorist' || operative?.revealed ? `${shortMoney(operative?.funds ?? 0)}${operative?.leader && side === 'terrorist' ? ` · ${t('LEADER')}` : ''}` : t('IDENTIFIED')}</text>}
        {agents.map((agent, index) => <g key={agent.id} className={`agent-token ${agent.status}${agent.follow ? ' tracking' : ''}${selectedAgentId === agent.id ? ' selected' : ''}`} transform={`translate(${node.x - w / 2 + 13 + (index % 5) * 24},${node.y - h / 2 - 10 - Math.floor(index / 5) * 22})`} role="button" tabIndex={0} aria-label={t('{id}, {status}', { id: agent.id, status: agent.follow ? t('tracking') : t(agent.status) })} onClick={() => onSelectAgent(agent.id)} onKeyDown={(event) => event.key === 'Enter' && onSelectAgent(agent.id)}><circle r="10" /><text y="3" textAnchor="middle">{agent.id.slice(1)}</text>{agent.follow && <path d="M-4 14 L0 18 L4 14" />}</g>)}
        {transactions.map((transaction, index) => <g key={transaction.id} className={`money-token transaction${selectedTransactionId === transaction.id ? ' selected' : ''}`} transform={`translate(${node.x - 45 + (index % 2) * 90},${node.y + h / 2 + 14 + Math.floor(index / 2) * 23})`} role="button" tabIndex={0} aria-label={t('{id}, {amount}', { id: transaction.id, amount: shortMoney(transaction.amount) })} onClick={() => onSelectTransaction(transaction.id)} onKeyDown={(event) => event.key === 'Enter' && onSelectTransaction(transaction.id)}><rect x="-41" y="-10" width="82" height="20" rx="5" /><text y="4" textAnchor="middle">{transaction.id} · {shortMoney(transaction.amount)}{transaction.courierLegs.includes(transaction.legIndex) ? ' · C' : ''}</text></g>)}
        {leads.map((lead, index) => <g key={lead.id} className={`money-token lead${selectedLeadId === lead.id ? ' selected' : ''}`} transform={`translate(${node.x - 45 + (index % 2) * 90},${node.y + h / 2 + 14 + Math.floor(index / 2) * 23})`} role="button" tabIndex={0} aria-label={t('Signal {amount} at {node}', { amount: shortMoney(lead.amount), node: name(node.id) })} onClick={() => onSelectLead(lead.id)} onKeyDown={(event) => event.key === 'Enter' && onSelectLead(lead.id)}><rect x="-41" y="-10" width="82" height="20" rx="5" /><text y="4" textAnchor="middle">? · {shortMoney(lead.amount)}</text></g>)}
      </g>;
    })}
    {side === 'state' && stateView.leads.length === 0 && <g className="empty-intelligence"><rect x="535" y="300" width="330" height="72" rx="10" /><text x="700" y="328" textAnchor="middle">{t('NO ACTIONABLE SIGNALS')}</text><text x="700" y="350" textAnchor="middle">{t('Assign analysts to observe, then resolve the turn.')}</text></g>}
  </svg>;
}
