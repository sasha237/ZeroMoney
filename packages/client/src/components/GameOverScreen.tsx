import type { GameState } from '@ftm/engine';
import { money } from '../game/format';
import { useLang, useT } from '../i18n';
import { localizeEngineText } from '../i18n/engine';

export function GameOverScreen({ game, onRematch, onMenu }: { game: GameState; onRematch: () => void; onMenu: () => void }) {
  const t = useT();
  const lang = useLang();
  const stateWon = game.winner === 'state';
  const titles = {
    'leader-funded': t('The operation is funded'),
    'leader-apprehended': t('Collective leader exposed'),
    'wrong-accusation': t('The identification failed'),
    'funding-check': t('The collective went dark'),
    insolvency: t('The funding stream collapsed'),
  };
  return <div className="screen gameover"><div className={`gameover-card ${stateWon ? 'state' : 'terrorist'}`}>
    <span className="eyebrow">{t('OPERATION COMPLETE · {turns} TURNS', { turns: game.turn })}</span>
    <div className="outcome-mark">{stateWon ? '◇' : '↗'}</div>
    <h1>{stateWon ? t('CORPORATION VICTORY') : t('HACKERS VICTORY')}</h1>
    <h2>{game.endReason ? titles[game.endReason] : ''}</h2>
    <p>{localizeEngineText(game.stateEvents.at(-1) ?? '', lang)}</p>
    <div className="outcome-stats"><div><span>{t('FUNDS SEIZED')}</span><strong>{money(game.frozenFunds)}</strong></div><div><span>{t('NODES REVEALED')}</span><strong>{game.revealedNodes.length - 1}</strong></div><div><span>{t('TRANSACTIONS ACTIVE')}</span><strong>{game.transactions.length}</strong></div></div>
    <div className="outcome-actions"><button className="submit-btn big" onClick={onRematch}>{t('REMATCH')}</button><button className="ghost-btn" onClick={onMenu}>{t('TITLE SCREEN')}</button></div>
  </div></div>;
}
