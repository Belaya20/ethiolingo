import type { LanguageCode } from '../../../packages/shared-types/src/index';
import type { LessonGroupType, LessonProgress, LessonSymbol, ScriptLesson } from './lessonModules';

const groupLabels: Record<LessonGroupType, string> = {
  'fidel-family': 'Fidel family',
  'qubee-letters': 'Qubee letters',
  'qubee-digraphs': 'Qubee digraphs',
};

function SymbolCard({
  language,
  symbol,
  selected,
  seen,
  onOpen,
}: {
  language: LanguageCode;
  symbol: LessonSymbol;
  selected: boolean;
  seen: boolean;
  onOpen: (symbol: LessonSymbol) => void;
}) {
  return (
    <button
      className={`symbol-card${selected ? ' is-selected' : ''}`}
      type="button"
      aria-label={`Open ${symbol.accessibleLabel}`}
      aria-pressed={selected}
      onClick={() => onOpen(symbol)}
    >
      <span className="symbol-glyph" lang={language}>{symbol.label}</span>
      {symbol.order && <span className="symbol-order">Order {symbol.order}</span>}
      {seen && <span className="symbol-seen">Opened</span>}
    </button>
  );
}

export function LessonList({
  language,
  languageName,
  scriptName,
  lessons,
  progress,
  packRejected,
  onOpenLesson,
}: {
  language: LanguageCode;
  languageName: string;
  scriptName: string;
  lessons: ScriptLesson[] | null;
  progress: LessonProgress | null;
  packRejected: boolean;
  onOpenLesson: (lesson: ScriptLesson) => void;
}) {
  const totalSymbols = lessons?.reduce((total, lesson) => total + lesson.symbols.length, 0) ?? 0;

  return (
    <section className="content-screen" aria-labelledby="lessons-title">
      <p className="eyebrow">YOUR LIBRARY</p>
      <h1 id="lessons-title">Lessons</h1>
      <p className="screen-intro">Approved {languageName} lessons are read from this device.</p>
      {lessons ? (
        <>
          <p className="progress-summary" role="status">
            {progress?.seenSymbolIds.length ?? 0} of {totalSymbols} symbols opened · {progress?.visitedLessonIds.length ?? 0} of {lessons.length} lessons visited
          </p>
          <div className="lesson-list">
            {lessons.map((lesson, index) => (
              <button className="lesson-row" type="button" key={lesson.id} onClick={() => onOpenLesson(lesson)}>
                <span className="lesson-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span className="lesson-row-copy">
                  <span className="lesson-row-title">{lesson.title}</span>
                  <span className="lesson-row-kind">{groupLabels[lesson.groupType]} · {lesson.symbols.length} symbols</span>
                </span>
                <span className="lesson-row-state">
                  {progress?.visitedLessonIds.includes(lesson.id) ? 'Revisit' : 'Start'}
                  <span aria-hidden="true">→</span>
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <article className="empty-card" role="status">
          <span className="empty-icon" aria-hidden="true"><BookIcon /></span>
          <h2>{packRejected ? 'Lesson pack unavailable' : 'No approved lessons available offline'}</h2>
          <p>Only independently reviewed, approved {languageName} content can be loaded. This app does not include an approved lesson pack yet.</p>
          <div className="empty-language"><span className="empty-language-mark">{language === 'am' ? 'አ' : 'Q'}</span><span>{languageName}<small>{scriptName} learning path</small></span></div>
        </article>
      )}
    </section>
  );
}

export function ScriptLessonView({
  language,
  lesson,
  progress,
  selectedSymbolId,
  unavailableAudio,
  progressError,
  onBack,
  onOpenSymbol,
  onAudioError,
}: {
  language: LanguageCode;
  lesson: ScriptLesson;
  progress: LessonProgress | null;
  selectedSymbolId: string | null;
  unavailableAudio: string[];
  progressError: boolean;
  onBack: () => void;
  onOpenSymbol: (symbol: LessonSymbol) => void;
  onAudioError: (symbolId: string) => void;
}) {
  const selectedSymbol = lesson.symbols.find((symbol) => symbol.id === selectedSymbolId) ?? null;

  return (
    <section className="content-screen lesson-screen" aria-labelledby="active-lesson-title">
      <button className="back-button" type="button" onClick={onBack}>← All lessons</button>
      <p className="eyebrow">{groupLabels[lesson.groupType]}</p>
      <h1 id="active-lesson-title">{lesson.title}</h1>
      <p className="screen-intro">
        {language === 'am'
          ? 'Explore the reviewed Fidel family by vowel order.'
          : lesson.groupType === 'qubee-digraphs'
            ? 'Explore the reviewed Qubee digraphs.'
            : 'Explore the reviewed Qubee letters.'}
      </p>
      {language === 'am' ? (
        <div className="fidel-orders">
          {Array.from({ length: 7 }, (_, index) => index + 1).map((order) => {
            const symbols = lesson.symbols.filter((symbol) => symbol.order === order);
            return symbols.length === 0 ? null : (
              <section className="fidel-order" key={order} aria-labelledby={`fidel-order-${order}`}>
                <h2 id={`fidel-order-${order}`}>Order {order}</h2>
                <div className="symbol-grid" role="group" aria-label={`Order ${order} symbols`}>
                  {symbols.map((symbol) => (
                    <SymbolCard
                      key={symbol.id}
                      language="am"
                      symbol={symbol}
                      selected={selectedSymbolId === symbol.id}
                      seen={Boolean(progress?.seenSymbolIds.includes(symbol.id))}
                      onOpen={onOpenSymbol}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="symbol-grid" role="group" aria-label={`${lesson.title} symbols`}>
          {lesson.symbols.map((symbol) => (
            <SymbolCard
              key={symbol.id}
              language="om"
              symbol={symbol}
              selected={selectedSymbolId === symbol.id}
              seen={Boolean(progress?.seenSymbolIds.includes(symbol.id))}
              onOpen={onOpenSymbol}
            />
          ))}
        </div>
      )}
      {selectedSymbol && (
        <article className="symbol-detail" aria-live="polite">
          <h2><span lang={language}>{selectedSymbol.label}</span> <span>{selectedSymbol.accessibleLabel}</span></h2>
          {selectedSymbol.audio && !unavailableAudio.includes(selectedSymbol.id) ? (
            <audio
              controls
              preload="none"
              aria-label={`Audio for ${selectedSymbol.accessibleLabel}`}
              src={selectedSymbol.audio.path}
              onError={() => onAudioError(selectedSymbol.id)}
            >
              Audio not yet available for {selectedSymbol.accessibleLabel}.
            </audio>
          ) : (
            <p className="audio-fallback" role="status">
              Audio not yet available for {selectedSymbol.accessibleLabel}. You can still study the displayed symbol.
            </p>
          )}
        </article>
      )}
      {progressError && (
        <p className="storage-alert" role="alert">Saved progress could not be read. Visits can still be recorded if local storage becomes available.</p>
      )}
    </section>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5zm0 0v17M8 6h8M8 10h8" />
    </svg>
  );
}
