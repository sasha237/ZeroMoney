import type { Side } from '@ftm/engine';
import { useT } from '../i18n';

export function HandoffScreen({ nextSide, onConfirm }: { nextSide: Side; onConfirm: () => void }) {
  const t = useT();
  const side = t(nextSide === 'state' ? 'Corporation' : 'Hackers');
  return <div className="screen handoff"><div className={`handoff-card ${nextSide}`}>
    <span className="eyebrow">{t('SECURE HOT-SEAT HANDOFF')}</span>
    <div className="handoff-icon">{nextSide === 'state' ? '◇' : '↗'}</div>
    <h2>{t('Pass the device')}</h2>
    <p className="handoff-to">{t('{side}, take control.', { side })}</p>
    <p>{t('The previous player’s orders are locked. Hidden financial intelligence and the leader’s identity remain protected.')}</p>
    <button className={`submit-btn big ${nextSide}`} onClick={onConfirm}>{t('BEGIN {side} PHASE', { side: side.toUpperCase() })}</button>
  </div></div>;
}
