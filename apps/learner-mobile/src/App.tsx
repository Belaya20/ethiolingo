import { useEffect, useMemo, useState } from 'react';
import type { LanguageCode } from '../../../packages/shared-types/src/index';
import { loadLanguagePreference, saveLanguagePreference } from './languagePreference';
import { LessonList, ScriptLessonView } from './LessonViews';
import {
  emptyLessonProgress,
  loadLessonPack,
  loadLessonProgress,
  recordLessonOpened,
  recordSymbolSeen,
  saveLessonProgress,
  type LessonSymbol,
  type ScriptLesson,
  type ScriptLessonPack,
} from './lessonModules';

type Screen = 'home' | 'lessons' | 'lesson' | 'settings';

type StorageAdapter = Pick<Storage, 'getItem' | 'setItem'>;
type LessonPackRegistry = Partial<Record<LanguageCode, unknown>>;

const bundledLessonPacks: LessonPackRegistry = {};

const languages: Array<{ code: LanguageCode; name: string; script: string }> = [
  { code: 'am', name: 'Amharic', script: 'Fidel script' },
  { code: 'om', name: 'Afaan Oromo', script: 'Qubee script' },
];

const languageDetails: Record<LanguageCode, { name: string; script: string }> = {
  am: { name: 'Amharic', script: 'Fidel' },
  om: { name: 'Afaan Oromo', script: 'Qubee' },
};

function readInitialLanguage(storage: Pick<Storage, 'getItem'>): { language: LanguageCode | null; error: string | null } {
  try {
    return { language: loadLanguagePreference(storage), error: null };
  } catch {
    return { language: null, error: 'This device could not read saved settings.' };
  }
}

function Icon({ name }: { name: 'home' | 'book' | 'settings' }) {
  if (name === 'home') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></svg>;
  }
  if (name === 'book') {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5zm0 0v17M8 6h8M8 10h8" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="m19.4 15 .1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 1 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3H3.7a1.8 1.8 0 1 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 1 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 1 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" /></svg>;
}

function LanguageChoices({
  selected,
  onSelect,
}: {
  selected: LanguageCode | null;
  onSelect: (language: LanguageCode) => void;
}) {
  return (
    <div className="language-options" role="group" aria-label="Learning language">
      {languages.map(({ code, name, script }) => (
        <button
          className={`language-option${selected === code ? ' is-selected' : ''}`}
          type="button"
          aria-pressed={selected === code}
          key={code}
          onClick={() => onSelect(code)}
        >
          <span className="language-mark" aria-hidden="true">{code === 'am' ? 'አ' : 'Q'}</span>
          <span className="language-copy">
            <span className="language-name">{name}</span>
            <span className="language-script">{script}</span>
          </span>
          <span className="language-check" aria-hidden="true">{selected === code ? '✓' : ''}</span>
        </button>
      ))}
    </div>
  );
}

export function LearnerApp({
  packs = bundledLessonPacks,
  storage,
}: {
  packs?: LessonPackRegistry;
  storage?: StorageAdapter;
}) {
  const [browserStorage] = useState<StorageAdapter>(() => ({
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
  }));
  const localStorage = storage ?? browserStorage;
  const [initial] = useState(() => readInitialLanguage(localStorage));
  const [language, setLanguage] = useState<LanguageCode | null>(initial.language);
  const [screen, setScreen] = useState<Screen>('home');
  const [storageError, setStorageError] = useState(initial.error);
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [symbolId, setSymbolId] = useState<string | null>(null);
  const [unavailableAudio, setUnavailableAudio] = useState<string[]>([]);

  function chooseLanguage(nextLanguage: LanguageCode) {
    try {
      saveLanguagePreference(localStorage, nextLanguage);
      setLanguage(nextLanguage);
      setLessonId(null);
      setSymbolId(null);
      setUnavailableAudio([]);
      setStorageError(null);
    } catch {
      setStorageError('Your language choice could not be saved. Check this device’s storage settings and try again.');
    }
  }

  const currentLanguage = language ? languageDetails[language] : null;
  const packValue = language ? packs[language] : undefined;
  const packLoad = language
    ? packValue === undefined
      ? { ok: false as const, errors: ['No approved lesson pack is available offline.'] }
      : loadLessonPack(packValue, language)
    : null;
  const pack = packLoad?.ok ? packLoad.pack : null;
  const progressLoad = language && pack
    ? loadLessonProgress(localStorage, language, pack.version, pack)
    : null;
  const progress = progressLoad?.ok ? progressLoad.progress : null;
  const activeLesson = pack?.lessons.find((lesson) => lesson.id === lessonId) ?? null;
  const totalSymbols = pack?.lessons.reduce((total, lesson) => total + lesson.symbols.length, 0) ?? 0;
  const approvedAudioPaths = useMemo(
    () => [...new Set(pack?.lessons.flatMap((lesson) => lesson.symbols.flatMap((symbol) => symbol.audio ? [symbol.audio.path] : [])) ?? [])],
    [pack],
  );

  useEffect(() => {
    if (approvedAudioPaths.length === 0 || !('serviceWorker' in navigator)) return undefined;
    const cacheApprovedAudio = () => {
      navigator.serviceWorker.controller?.postMessage({
        type: 'CACHE_APPROVED_AUDIO',
        paths: approvedAudioPaths,
      });
    };
    cacheApprovedAudio();
    navigator.serviceWorker.addEventListener('controllerchange', cacheApprovedAudio);
    return () => navigator.serviceWorker.removeEventListener('controllerchange', cacheApprovedAudio);
  }, [approvedAudioPaths]);

  function saveProgress(nextProgress: ReturnType<typeof emptyLessonProgress>) {
    try {
      saveLessonProgress(localStorage, nextProgress);
    } catch {
      setStorageError('Lesson progress could not be saved on this device.');
    }
  }

  function openLesson(lesson: ScriptLesson) {
    if (!pack || !language) return;
    setLessonId(lesson.id);
    setSymbolId(null);
    setScreen('lesson');
    const current = loadLessonProgress(localStorage, language, pack.version, pack);
    if (!current.ok) setStorageError(current.errors.join(' '));
    const progress = current.ok ? current.progress : emptyLessonProgress(language, pack.version);
    saveProgress(recordLessonOpened(progress, lesson.id));
  }

  function openSymbol(symbol: LessonSymbol) {
    if (!pack || !language) return;
    setSymbolId(symbol.id);
    const current = loadLessonProgress(localStorage, language, pack.version, pack);
    if (!current.ok) setStorageError(current.errors.join(' '));
    const progress = current.ok ? current.progress : emptyLessonProgress(language, pack.version);
    saveProgress(recordSymbolSeen(progress, symbol.id));
  }

  function returnToLessons() {
    setLessonId(null);
    setSymbolId(null);
    setScreen('lessons');
  }

  function markAudioUnavailable(id: string) {
    setUnavailableAudio((current) => current.includes(id) ? current : [...current, id]);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); setScreen('home'); }}>
          <span className="brand-mark" aria-hidden="true">s</span>
          <span>semay<span className="brand-period">.</span></span>
        </a>
        <div className="topbar-note"><span className="status-dot" />Made for offline learning</div>
        {currentLanguage && (
          <button className="language-chip" type="button" onClick={() => setScreen('settings')}>
            <span className={`language-chip-mark ${language === 'am' ? 'ethiopic' : ''}`} aria-hidden="true">
              {language === 'am' ? 'አ' : 'Q'}
            </span>
            {currentLanguage.name}
          </button>
        )}
      </header>

      <main className="main-content">
        {storageError && <p className="storage-alert" role="alert">{storageError}</p>}
        {!language ? (
          <section className="welcome-panel" aria-labelledby="welcome-title">
            <p className="eyebrow">YOUR LEARNING JOURNEY</p>
            <h1 id="welcome-title">A new language.<br /><span>A world of connection.</span></h1>
            <p className="welcome-description">Choose the language you’d like to learn. Your choice is saved on this device.</p>
            <LanguageChoices selected={language} onSelect={chooseLanguage} />
            <p className="privacy-note"><span aria-hidden="true">⌂</span> No account needed. Your choice stays on this device.</p>
          </section>
        ) : (
          <>
            {currentLanguage && screen === 'home' && (
              <section className="home-screen" aria-labelledby="home-title">
                <div className="welcome-copy">
                  <p className="eyebrow">YOUR LEARNING SPACE</p>
                  <h1 id="home-title">A little learning,<br /><span>a lasting connection.</span></h1>
                  <p>Take your time. Your learning journey is right here on this device.</p>
                </div>
                <div className="home-art" aria-hidden="true">
                  <div className="art-sun" />
                  <div className="art-arch"><span className="art-letter">{language === 'am' ? 'አ' : 'Q'}</span></div>
                  <div className="art-ground" />
                  <span className="art-leaf art-leaf-left" />
                  <span className="art-leaf art-leaf-right" />
                </div>
                <article className="journey-card">
                  <div className="journey-heading">
                    <span className="journey-icon"><Icon name="book" /></span>
                    <span className="journey-label">PICK UP WHERE YOU ARE</span>
                    <span className="journey-tag"><span className="status-dot" />Saved on device</span>
                  </div>
                  <h2>{currentLanguage.name} <span className="journey-separator">/</span> {currentLanguage.script}</h2>
                  {pack && progress ? (
                    <p>{progress.seenSymbolIds.length} of {totalSymbols} symbols opened across {pack.lessons.length} reviewed lessons. This records visits only, not learning or mastery.</p>
                  ) : pack ? (
                    <p>Approved lessons are on this device, but saved visit progress could not be read.</p>
                  ) : (
                    <p>Your learning space is ready. Approved {currentLanguage.name} lessons will appear here when a reviewed pack is available.</p>
                  )}
                  <button className="primary-button" type="button" onClick={() => setScreen('lessons')}>
                    Explore lessons <span aria-hidden="true">↗</span>
                  </button>
                </article>
                <aside className="offline-note">
                  <span className="offline-symbol" aria-hidden="true">⌁</span>
                  <span><strong>Ready when you are.</strong> The app shell and your language choice are available offline.</span>
                </aside>
                {progressLoad && !progressLoad.ok && (
                  <p className="storage-alert" role="alert">Saved lesson progress could not be read. Reopen a lesson to start a fresh local visit record.</p>
                )}
              </section>
            )}

            {currentLanguage && screen === 'lessons' && (
              <>
                <LessonList
                  language={language}
                  languageName={currentLanguage.name}
                  scriptName={currentLanguage.script}
                  lessons={pack?.lessons ?? null}
                  progress={progress}
                  packRejected={packValue !== undefined && packLoad !== null && !packLoad.ok}
                  onOpenLesson={openLesson}
                />
                {progressLoad && !progressLoad.ok && (
                  <p className="storage-alert" role="alert">Saved progress could not be read. Reopen a lesson to start a fresh local visit record.</p>
                )}
              </>
            )}

            {currentLanguage && screen === 'lesson' && activeLesson && (
              <ScriptLessonView
                language={language}
                lesson={activeLesson}
                progress={progress}
                selectedSymbolId={symbolId}
                unavailableAudio={unavailableAudio}
                progressError={progressLoad !== null && !progressLoad.ok}
                onBack={returnToLessons}
                onOpenSymbol={openSymbol}
                onAudioError={markAudioUnavailable}
              />
            )}

            {currentLanguage && screen === 'settings' && (
              <section className="content-screen" aria-labelledby="settings-title">
                <p className="eyebrow">MADE FOR YOU</p>
                <h1 id="settings-title">Settings</h1>
                <p className="screen-intro">Your preferences are kept on this device.</p>
                <div className="settings-card">
                  <div className="settings-title-row">
                    <div><h2>Learning language</h2><p>Choose the language you’re learning.</p></div>
                    <span className="settings-local">ON THIS DEVICE</span>
                  </div>
                  <LanguageChoices selected={language} onSelect={chooseLanguage} />
                </div>
                <div className="settings-footnote"><span className="status-dot" />Your language preference is stored locally. No account or connection is needed.</div>
              </section>
            )}
          </>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
        {([
          ['home', 'Home', 'home'],
          ['lessons', 'Lessons', 'book'],
          ['settings', 'Settings', 'settings'],
        ] as const).map(([id, label, icon]) => (
          <button
            className={`nav-item${screen === id || (id === 'lessons' && screen === 'lesson') ? ' active' : ''}`}
            type="button"
            key={id}
            aria-current={screen === id || (id === 'lessons' && screen === 'lesson') ? 'page' : undefined}
            onClick={() => id === 'lessons' ? returnToLessons() : setScreen(id)}
          >
            <Icon name={icon} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  return <LearnerApp />;
}
