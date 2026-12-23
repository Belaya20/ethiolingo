import type { ContentStatus, LanguageCode } from '../../../packages/shared-types/src/index';

export type LessonGroupType = 'fidel-family' | 'qubee-letters' | 'qubee-digraphs';

export interface LessonAudio {
  status: 'available';
  path: string;
  source: string;
  license: string;
  reviewerId: string;
}

export interface LessonSymbol {
  id: string;
  label: string;
  accessibleLabel: string;
  order?: number;
  audio?: LessonAudio;
}

export interface ScriptLesson {
  id: string;
  title: string;
  status: ContentStatus;
  reviewerId: string;
  sources: string[];
  groupType: LessonGroupType;
  symbols: LessonSymbol[];
}

export interface ScriptLessonPack {
  language: LanguageCode;
  version: string;
  status: ContentStatus;
  authorId: string;
  reviewedAt: string;
  lessons: ScriptLesson[];
}

export type LessonPackLoad =
  | { ok: true; pack: ScriptLessonPack }
  | { ok: false; errors: string[] };

const approvedStatuses = new Set<ContentStatus>(['approved', 'published']);
const groupTypesByLanguage: Record<LanguageCode, ReadonlySet<LessonGroupType>> = {
  am: new Set(['fidel-family']),
  om: new Set(['qubee-letters', 'qubee-digraphs']),
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isContentStatus(value: unknown): value is ContentStatus {
  return value === 'draft' || value === 'in_review' || value === 'approved' || value === 'published';
}

function isLessonGroupType(value: unknown): value is LessonGroupType {
  return value === 'fidel-family' || value === 'qubee-letters' || value === 'qubee-digraphs';
}

function isLocalAudioPath(path: string): boolean {
  const segments = path.startsWith('./audio/') ? path.slice('./audio/'.length).split('/') : [];
  return segments.length > 0
    && segments.every((segment) => segment.length > 0 && segment !== '.' && segment !== '..')
    && !path.includes('%')
    && !path.includes('\\')
    && !path.includes('?')
    && !path.includes('#');
}

function validateAudio(value: unknown, path: string): string[] {
  if (value === undefined) return [];
  if (!isRecord(value)) return [`${path}: invalid audio metadata`];

  const errors: string[] = [];
  if (value.status !== 'available') errors.push(`${path}: audio is not approved`);
  if (typeof value.path !== 'string' || !isLocalAudioPath(value.path)) {
    errors.push(`${path}: audio must use a local pack path`);
  }
  for (const key of ['source', 'license', 'reviewerId'] as const) {
    if (!isNonEmptyString(value[key])) errors.push(`${path}: audio ${key} is required`);
  }
  return errors;
}

function validateSymbol(value: unknown, groupType: unknown, authorId: string, path: string): string[] {
  if (!isRecord(value)) return [`${path}: invalid symbol`];

  const errors: string[] = [];
  for (const key of ['id', 'label', 'accessibleLabel'] as const) {
    if (!isNonEmptyString(value[key])) errors.push(`${path}: ${key} is required`);
  }

  if (isNonEmptyString(value.label)) {
    const characters = [...value.label];
    if (groupType === 'fidel-family') {
      if (characters.length !== 1) errors.push(`${path}: Fidel symbols must contain one character`);
      else if (!/^\p{Script=Ethiopic}$/u.test(value.label)) errors.push(`${path}: Fidel symbol must use Ethiopic script`);
      if (typeof value.order !== 'number' || !Number.isInteger(value.order) || value.order < 1 || value.order > 7) {
        errors.push(`${path}: Fidel order must be between 1 and 7`);
      }
    } else if (groupType === 'qubee-digraphs') {
      if (characters.length !== 2 || !characters.every((character) => /^\p{Script=Latin}$/u.test(character))) {
        errors.push(`${path}: Qubee digraphs must contain two Latin characters`);
      }
    } else if (groupType === 'qubee-letters'
      && (characters.length !== 1 || !/^\p{Script=Latin}$/u.test(value.label))) {
      errors.push(`${path}: Qubee letters must contain one Latin character`);
    }
  }

  errors.push(...validateAudio(value.audio, path));
  if (isRecord(value.audio) && value.audio.reviewerId === authorId) {
    errors.push(`${path}: audio author and reviewer must be different`);
  }
  return errors;
}

function validateLesson(value: unknown, language: LanguageCode, packAuthorId: string, index: number): string[] {
  const path = `lessons[${index}]`;
  if (!isRecord(value)) return [`${path}: invalid lesson`];

  const errors: string[] = [];
  for (const key of ['id', 'title', 'reviewerId'] as const) {
    if (!isNonEmptyString(value[key])) errors.push(`${path}: ${key} is required`);
  }
  if (!isContentStatus(value.status) || !approvedStatuses.has(value.status)) {
    errors.push(`${path}: lesson is not approved`);
  }
  if (isNonEmptyString(value.reviewerId) && value.reviewerId === packAuthorId) {
    errors.push(`${path}: author and reviewer must be different`);
  }
  if (!Array.isArray(value.sources) || value.sources.length < 2
    || value.sources.some((source) => !isNonEmptyString(source))
    || new Set(value.sources).size !== value.sources.length) {
    errors.push(`${path}: at least two distinct sources are required`);
  }
  if (!isLessonGroupType(value.groupType) || !groupTypesByLanguage[language].has(value.groupType)) {
    errors.push(`${path}: lesson group does not match its language`);
  }
  if (!Array.isArray(value.symbols) || value.symbols.length === 0) {
    errors.push(`${path}: at least one symbol is required`);
  } else {
    value.symbols.forEach((symbol, symbolIndex) => {
      errors.push(...validateSymbol(symbol, value.groupType, packAuthorId, `${path}.symbols[${symbolIndex}]`));
    });
    const symbolIds = value.symbols.filter(isRecord).map((symbol) => symbol.id);
    if (symbolIds.some(isNonEmptyString) && new Set(symbolIds).size !== symbolIds.length) {
      errors.push(`${path}: symbol IDs must be unique`);
    }
    if (value.groupType === 'fidel-family') {
      const orders = value.symbols.filter(isRecord).map((symbol) => symbol.order);
      if (orders.some((order) => Number.isInteger(order)) && new Set(orders).size !== orders.length) {
        errors.push(`${path}: Fidel orders must be unique within a family`);
      }
    }
  }

  return errors;
}

export function validateLessonPack(value: unknown, expectedLanguage: LanguageCode): string[] {
  if (!isRecord(value)) return ['lesson pack: invalid data'];

  const errors: string[] = [];
  if (value.language !== expectedLanguage) errors.push('lesson pack: language mismatch');
  if (!isNonEmptyString(value.version)) errors.push('lesson pack: version is required');
  if (!isContentStatus(value.status) || !approvedStatuses.has(value.status)) {
    errors.push('lesson pack: pack is not approved');
  }
  if (!isNonEmptyString(value.authorId)) errors.push('lesson pack: author is required');
  if (!isNonEmptyString(value.reviewedAt) || Number.isNaN(Date.parse(value.reviewedAt))) {
    errors.push('lesson pack: valid review date is required');
  }
  if (!Array.isArray(value.lessons) || value.lessons.length === 0) {
    errors.push('lesson pack: no approved lessons are available');
  } else {
    const authorId = isNonEmptyString(value.authorId) ? value.authorId : '';
    value.lessons.forEach((lesson, index) => errors.push(...validateLesson(lesson, expectedLanguage, authorId, index)));
    const lessonIds = value.lessons.filter(isRecord).map((lesson) => lesson.id);
    if (lessonIds.some(isNonEmptyString) && new Set(lessonIds).size !== lessonIds.length) {
      errors.push('lesson pack: lesson IDs must be unique');
    }
    const symbolIds = value.lessons.filter(isRecord)
      .flatMap((lesson) => Array.isArray(lesson.symbols) ? lesson.symbols : [])
      .filter(isRecord)
      .map((symbol) => symbol.id);
    if (symbolIds.some(isNonEmptyString) && new Set(symbolIds).size !== symbolIds.length) {
      errors.push('lesson pack: symbol IDs must be unique');
    }
    const audioPaths = value.lessons.filter(isRecord)
      .flatMap((lesson) => Array.isArray(lesson.symbols) ? lesson.symbols : [])
      .filter(isRecord)
      .map((symbol) => isRecord(symbol.audio) ? symbol.audio.path : undefined)
      .filter(isNonEmptyString);
    if (new Set(audioPaths).size !== audioPaths.length) {
      errors.push('lesson pack: audio paths must be unique per symbol');
    }
  }

  return errors;
}

export function loadLessonPack(value: unknown, expectedLanguage: LanguageCode): LessonPackLoad {
  const errors = validateLessonPack(value, expectedLanguage);
  return errors.length > 0
    ? { ok: false, errors }
    : { ok: true, pack: value as ScriptLessonPack };
}

export interface LessonProgress {
  language: LanguageCode;
  packVersion: string;
  visitedLessonIds: string[];
  seenSymbolIds: string[];
}

export type LessonProgressLoad =
  | { ok: true; progress: LessonProgress }
  | { ok: false; errors: string[] };

export function emptyLessonProgress(language: LanguageCode, packVersion: string): LessonProgress {
  return { language, packVersion, visitedLessonIds: [], seenSymbolIds: [] };
}

export function loadLessonProgress(
  storage: Pick<Storage, 'getItem'>,
  language: LanguageCode,
  packVersion: string,
  pack: ScriptLessonPack,
): LessonProgressLoad {
  const fallback = emptyLessonProgress(language, packVersion);
  let raw: string | null;

  try {
    raw = storage.getItem(`semay.lesson-progress.${language}.${packVersion}`);
  } catch {
    return { ok: false, errors: ['Local lesson progress could not be read.'] };
  }
  if (raw === null) return { ok: true, progress: fallback };

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { ok: false, errors: ['Saved lesson progress is invalid.'] };
  }
  if (!isRecord(value) || value.language !== language || value.packVersion !== packVersion
    || !Array.isArray(value.visitedLessonIds) || !Array.isArray(value.seenSymbolIds)
    || value.visitedLessonIds.some((id) => !isNonEmptyString(id))
    || value.seenSymbolIds.some((id) => !isNonEmptyString(id))) {
    return { ok: false, errors: ['Saved lesson progress is invalid.'] };
  }

  const lessonIds = new Set(pack.lessons.map((lesson) => lesson.id));
  const symbolIds = new Set(pack.lessons.flatMap((lesson) => lesson.symbols.map((symbol) => symbol.id)));
  if (value.visitedLessonIds.some((id) => !lessonIds.has(id))
    || value.seenSymbolIds.some((id) => !symbolIds.has(id))) {
    return { ok: false, errors: ['Saved lesson progress does not match the approved lesson pack.'] };
  }

  return {
    ok: true,
    progress: {
      language,
      packVersion,
      visitedLessonIds: [...new Set(value.visitedLessonIds as string[])],
      seenSymbolIds: [...new Set(value.seenSymbolIds as string[])],
    },
  };
}

export function recordLessonOpened(progress: LessonProgress, lessonId: string): LessonProgress {
  return progress.visitedLessonIds.includes(lessonId)
    ? progress
    : { ...progress, visitedLessonIds: [...progress.visitedLessonIds, lessonId] };
}

export function recordSymbolSeen(progress: LessonProgress, symbolId: string): LessonProgress {
  return progress.seenSymbolIds.includes(symbolId)
    ? progress
    : { ...progress, seenSymbolIds: [...progress.seenSymbolIds, symbolId] };
}

export function saveLessonProgress(storage: Pick<Storage, 'setItem'>, progress: LessonProgress): void {
  storage.setItem(
    `semay.lesson-progress.${progress.language}.${progress.packVersion}`,
    JSON.stringify(progress),
  );
}
