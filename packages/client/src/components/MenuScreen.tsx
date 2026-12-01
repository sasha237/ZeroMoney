import { useT } from '../i18n';

export function MenuScreen({ onStart }: { onStart: () => void }) {
  const t = useT();
  return <main className="menu-screen">
    <div className="menu-grid" aria-hidden="true" />
    <section className="menu-hero">
      <span className="eyebrow">{t('GLOBAL FINANCIAL INTELLIGENCE · HOT-SEAT STRATEGY')}</span>
      <h1><span>{t('FOLLOW')}</span> {t('THE MONEY')}</h1>
      <p className="menu-tagline">{t('Every transfer leaves a trace.')}<br />{t('Every trace demands a choice.')}</p>
      <button className="submit-btn big menu-start" onClick={onStart}>{t('START OPERATION')}</button>
      <p className="menu-note">{t('Two players · One device · Hidden orders · Seeded simulation')}</p>
    </section>
    <section className="menu-roles">
      <article className="menu-role terrorist"><span className="role-number">{t('01 / COVERT FINANCE')}</span><h2>{t('Hackers')}</h2><p>{t('Route $25,000 to the hidden collective leader. Balance speed, secrecy, and the group’s continuing operating costs.')}</p><div className="role-tags"><span>{t('BANKS')}</span><span>{t('HAWALAS')}</span><span>{t('COURIERS')}</span></div></article>
      <article className="menu-role state"><span className="role-number">{t('02 / CORPORATE COUNTER-FINANCE')}</span><h2>{t('Corporation')}</h2><p>{t('Deploy ten analysts. Trace transactions to expose the network, or freeze funds before they disappear.')}</p><div className="role-tags"><span>{t('OBSERVE')}</span><span>{t('TRACE')}</span><span>{t('FREEZE')}</span></div></article>
    </section>
  </main>;
}
