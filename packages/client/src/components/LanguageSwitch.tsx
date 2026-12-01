import { useLang, useT, type Lang } from '../i18n';

export function LanguageSwitch({ onLang }: { onLang: (lang: Lang) => void }) {
  const lang = useLang();
  const t = useT();
  return <div className="lang-switch" role="group" aria-label={t('Language')}>
    {(['en', 'ru'] as const).map((candidate) => <button key={candidate} className={lang === candidate ? 'active' : ''} aria-pressed={lang === candidate} onClick={() => onLang(candidate)}>{candidate === 'en' ? 'EN' : 'RU'}</button>)}
  </div>;
}
