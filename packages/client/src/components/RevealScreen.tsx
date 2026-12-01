import type { TurnSummary } from '@ftm/engine';
import { useLang, useT } from '../i18n';
import { localizeEngineText } from '../i18n/engine';

export function RevealScreen({ summary, turn, onFinish }: { summary: TurnSummary; turn: number; onFinish: () => void }) {
  const t = useT();
  const lang = useLang();
  return <div className="screen reveal"><div className="reveal-card">
    <span className="eyebrow">{t('ENCRYPTED ORDERS SYNCHRONIZED')}</span>
    <h2>{t('Turn {turn} resolved', { turn })}</h2>
    <div className="resolve-line"><span /><i /><span /></div>
    <div className="public-events">
      {summary.publicEvents.map((event, index) => <p key={index}>{localizeEngineText(event, lang)}</p>)}
      {summary.state.status === 'finished' && <p className="state-text">{t('The operation has ended. Continue to view the outcome.')}</p>}
    </div>
    <p className="privacy-note">{t('Role-specific intelligence is available in each player’s event log after the handoff.')}</p>
    <button className="submit-btn big" onClick={onFinish}>{summary.state.status === 'finished' ? t('VIEW OUTCOME') : t('CONTINUE')}</button>
  </div></div>;
}
