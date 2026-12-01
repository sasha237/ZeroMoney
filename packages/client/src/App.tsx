import { useCallback, useEffect, useReducer, useState } from 'react';
import { initStore, reducer } from './game/store';
import { TopBar } from './components/TopBar';
import { PlanningScreen } from './components/PlanningScreen';
import { HandoffScreen } from './components/HandoffScreen';
import { RevealScreen } from './components/RevealScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { HelpModal } from './components/HelpModal';
import { MenuScreen } from './components/MenuScreen';
import { LanguageSwitch } from './components/LanguageSwitch';
import { LangContext, useT, type Lang } from './i18n';

function MenuTopBar({ onStart, onHelp, onLang }: { onStart: () => void; onHelp: () => void; onLang: (lang: Lang) => void }) {
  const t = useT();
  return <header className="topbar menu-topbar">
    <div className="brand"><span className="brand-dot" /><span className="neon-logo">{t('FOLLOW THE MONEY')}</span></div>
    <div className="topbar-actions">
      <button className="ghost-btn" onClick={onHelp} aria-label={t('Help')}>?</button>
      <LanguageSwitch onLang={onLang} />
      <button className="ghost-btn" onClick={onStart}>{t('New game')}</button>
    </div>
  </header>;
}

export default function App() {
  const [store, dispatch] = useReducer(reducer, undefined, () => initStore(Date.now()));
  const [started, setStarted] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [lang, setLang] = useState<Lang>(() => localStorage.getItem('ftm-lang') === 'ru' ? 'ru' : 'en');
  const closeHelp = useCallback(() => setHelpOpen(false), []);
  useEffect(() => { localStorage.setItem('ftm-lang', lang); document.documentElement.lang = lang; }, [lang]);
  const reset = () => { dispatch({ type: 'reset', seed: Date.now() }); setStarted(true); };

  return <LangContext.Provider value={lang}>
    {!started ? <div className="app menu-app">
      <MenuTopBar onStart={() => setStarted(true)} onHelp={() => setHelpOpen(true)} onLang={setLang} />
      <MenuScreen onStart={() => setStarted(true)} />
      {helpOpen && <HelpModal onClose={closeHelp} />}
    </div> : <div className="app">
      <TopBar store={store} onHelp={() => setHelpOpen(true)} onReset={reset} onMenu={() => setStarted(false)} onLang={setLang} />
      <main className="main">
        {store.phase.kind === 'planning' && <PlanningScreen key={`${store.game.turn}-${store.phase.side}`} store={store} dispatch={dispatch} />}
        {store.phase.kind === 'handoff' && <HandoffScreen nextSide={store.phase.nextSide} onConfirm={() => dispatch({ type: 'confirmHandoff' })} />}
        {store.phase.kind === 'reveal' && <RevealScreen summary={store.phase.summary} turn={store.phase.turn} onFinish={() => dispatch({ type: 'finishReveal' })} />}
        {store.phase.kind === 'gameover' && <GameOverScreen game={store.game} onRematch={reset} onMenu={() => setStarted(false)} />}
      </main>
      {helpOpen && <HelpModal onClose={closeHelp} />}
    </div>}
  </LangContext.Provider>;
}
