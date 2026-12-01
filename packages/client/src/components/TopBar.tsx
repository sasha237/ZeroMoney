import { RULES } from '@ftm/engine';
import { money } from '../game/format';
import type { StoreState } from '../game/store';
import { useT, type Lang } from '../i18n';
import { LanguageSwitch } from './LanguageSwitch';

export function TopBar({ store, onHelp, onReset, onMenu, onLang }: {
  store: StoreState;
  onHelp: () => void;
  onReset: () => void;
  onMenu: () => void;
  onLang: (lang: Lang) => void;
}) {
  const t = useT();
  const planning = store.phase.kind === 'planning' ? store.phase : null;
  const turn = store.phase.kind === 'reveal' ? store.phase.turn : store.game.turn;
  const sideName = (side: 'state' | 'terrorist') => t(side === 'state' ? 'Corporation' : 'Hackers');
  return <header className="topbar">
    <button className="brand" onClick={onMenu} aria-label={t('Return to title screen')}><span className="brand-dot" /><span className="neon-logo">{t('FOLLOW THE MONEY')}</span></button>
    <div className="topbar-center">
      {planning?.side === 'terrorist' && <span className="changes-counter terrorist">{t('NEW TRANSFERS {used}/{max}', { used: store.terroristDraft.create.length, max: RULES.maxNewTransactions })}</span>}
      {planning?.side === 'state' && <span className="changes-counter state">{t('ANALYST ORDERS {used}/{max}', { used: store.stateDraft.actions.length, max: store.game.agents.length })}</span>}
      <span className="turn-tracker">{t('TURN {turn}', { turn })}</span>
      {turn % RULES.fundingCheckpoint === 0 && <span className="checkpoint-badge">{t('FUNDING CHECK')}</span>}
    </div>
    <div className="topbar-actions">
      <span className={`role-chip ${planning?.side ?? 'state'}`}>{planning ? t('{side} PHASE', { side: sideName(planning.side).toUpperCase() }) : t('RESOLUTION')}</span>
      <button className="ghost-btn" onClick={onHelp} aria-label={t('Help')}>?</button>
      <LanguageSwitch onLang={onLang} />
      <button className="ghost-btn" onClick={onReset}>{t('New game')}</button>
    </div>
  </header>;
}

export function ResourceStrip({ store }: { store: StoreState }) {
  const t = useT();
  const side = store.phase.kind === 'planning' ? store.phase.side : 'terrorist';
  return <div className={`resource-strip ${side}`}>
    {side === 'terrorist' ? <>
      <div><span>{t('AVAILABLE')}</span><strong>{money(store.game.availableFunds)}</strong></div>
      <div><span>{t('FUTURE RESERVE')}</span><strong>{money(store.game.futureReserve)}</strong></div>
      <div><span>{t('IN NETWORK')}</span><strong>{money(store.game.transactions.reduce((sum, tx) => sum + tx.amount, 0))}</strong></div>
      <div><span>{t('FROZEN BY CORPORATION')}</span><strong className="neg">{money(store.game.frozenFunds)}</strong></div>
    </> : <>
      <div><span>{t('ANALYSTS DEPLOYED')}</span><strong>{store.game.agents.length}</strong></div>
      <div><span>{t('ACTIVE TRACES')}</span><strong>{store.game.agents.filter((agent) => agent.follow).length}</strong></div>
      <div><span>{t('NODES REVEALED')}</span><strong>{store.game.revealedNodes.length - 1}/13</strong></div>
      <div><span>{t('FUNDS SEIZED')}</span><strong className="pos">{money(store.game.frozenFunds)}</strong></div>
    </>}
  </div>;
}
