import { getStateView, RULES } from '@ftm/engine';
import { money } from '../game/format';
import { selectDraftFunds, selectStateErrors, selectTerroristErrors, type StoreState } from '../game/store';
import { useLang, useT } from '../i18n';
import { localizeEngineText } from '../i18n/engine';

export function BottomPanel({ store, onSubmit }: { store: StoreState; onSubmit: () => void }) {
  const t = useT();
  const lang = useLang();
  const side = store.phase.kind === 'planning' ? store.phase.side : 'terrorist';
  const errors = side === 'terrorist' ? selectTerroristErrors(store) : selectStateErrors(store);
  const stateView = getStateView(store.game);
  const nextCheckpoint = Math.ceil(store.game.turn / RULES.fundingCheckpoint) * RULES.fundingCheckpoint;
  return <footer className={`bottom-panel ${side}`}>
    <div className="cell-status"><span className="eyebrow">{t('HACKER COLLECTIVE')}</span><div className="operative-meters">{store.game.operatives.map((operative) => { const visible = side === 'terrorist' || operative.revealed; return <div key={operative.id} className={!visible ? 'concealed' : ''}><span>{visible ? operative.name : t('UNIDENTIFIED')}{operative.leader && side === 'terrorist' ? ` · ${t('LEADER')}` : ''}</span><div className="fund-bar"><i style={{ width: `${visible ? Math.min(100, operative.funds / RULES.leaderTarget * 100) : 0}%` }} /></div><strong>{visible ? money(operative.funds) : '—'}</strong></div>; })}</div><small>{t('Next $5k funding check: turn {turn}', { turn: nextCheckpoint })}</small></div>
    <div className="turn-economy">{side === 'terrorist' ? <><span>{t('UNALLOCATED FUNDS')}</span><strong>{money(selectDraftFunds(store))}</strong><small>{t('Income next turn: {amount}', { amount: money(Math.min(RULES.incomePerTurn, store.game.futureReserve)) })}</small></> : <><span>{t('VISIBLE INSTITUTIONS')}</span><strong>{stateView.revealedNodes.filter((id) => id !== 'financier').length}/13</strong><small>{t('{count} actionable signal(s)', { count: stateView.leads.length })}</small></>}</div>
    <div className="submit-area">{errors.length > 0 && <div className="errors" role="alert">{errors.slice(0, 2).map((error) => <span key={error}>{localizeEngineText(error, lang)}</span>)}</div>}<p>{side === 'terrorist' ? t('Orders remain hidden from the Corporation until resolution.') : t('Unassigned available analysts remain idle.')}</p><button className={`submit-btn ${side}`} disabled={errors.length > 0} onClick={onSubmit}>{side === 'terrorist' ? t('LOCK FUNDING ORDERS') : t('RESOLVE TURN')}<span>→</span></button></div>
  </footer>;
}
