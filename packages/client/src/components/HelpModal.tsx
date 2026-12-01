import { useEffect, useRef } from 'react';
import { useT } from '../i18n';

export function HelpModal({ onClose }: { onClose: () => void }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const dialog = ref.current;
    const focusable = () => Array.from(dialog?.querySelectorAll<HTMLElement>('button, [href], input, select, [tabindex]:not([tabindex="-1"])') ?? []).filter((el) => !el.hasAttribute('disabled'));
    focusable()[0]?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const items = focusable();
      const first = items[0];
      const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', keydown, true);
    return () => { document.removeEventListener('keydown', keydown, true); previous?.focus(); };
  }, [onClose]);
  return <div className="modal-backdrop" onClick={onClose}>
    <div className="modal" role="dialog" aria-modal="true" aria-label={t('How to play')} ref={ref} onClick={(event) => event.stopPropagation()}>
      <div className="modal-head"><div><span className="eyebrow">{t('FIELD MANUAL')}</span><h2>{t('How to play')}</h2></div><button className="ghost-btn" onClick={onClose}>{t('Close')}</button></div>
      <div className="modal-body rules-grid">
        <section><h3 className="terrorist-text">{t('Hackers operation')}</h3><p>{t('Move money from the sponsor to three hackers. Raise the secret leader’s balance to')} <strong>$25,000</strong>.</p><ul>
          <li>{t('$5,000 available initially; $6,000 more each turn.')}</li><li>{t('Create at most five transactions per turn in $1,000 increments.')}</li><li>{t('Choose a complete bank or hawala route. Networks never mix.')}</li><li>{t('Reroute existing funds or hire couriers on bank-to-bank legs.')}</li><li>{t('Couriers cost $500, add one turn, and break tracking on departure.')}</li>
        </ul></section>
        <section><h3 className="state-text">{t('Corporation operation')}</h3><p>{t('Ten analysts gather intelligence and seize funds. Correctly expose a revealed leader or make financing impossible.')}</p><ul>
          <li>{t('Observe to detect arrivals at the end of this turn; signals become actionable next turn.')}</li><li>{t('Trace bank transfers continuously. Hawala tracking ends after one hop.')}</li><li>{t('Freeze one bank signal or lock down every spotted signal at a hawala.')}</li><li>{t('Freezing occupies the analyst for the following turn.')}</li><li>{t('An incorrect leader identification immediately loses the game.')}</li>
        </ul></section>
        <section><h3>{t('Routes & false leads')}</h3><p>{t('Dashed routes take one extra turn. Delays stack with courier delays.')}</p><p>{t('Observed nodes generate up to three false leads. Per-attempt chances are')} <strong>70%</strong> / <strong>35%</strong> / <strong>17%</strong>.</p><p>{t('Four signals at one node guarantee at least one real transaction.')}</p></section>
        <section><h3>{t('Upkeep & victory')}</h3><p>{t('Each hacker loses $1,000 after movement. On turns 5, 10, 15, and so on, every hacker must hold at least $5,000.')}</p><p>{t('The Corporation wins if the leader’s balance plus all available, reserved, and in-network funds falls below $25,000. Delivery victory resolves before upkeep.')}</p></section>
      </div>
    </div>
  </div>;
}
