import { describe, expect, it } from 'vitest';
import {
  emptyLessonProgress,
  loadLessonPack,
  loadLessonProgress,
  recordLessonOpened,
  recordSymbolSeen,
  saveLessonProgress,
  validateLessonPack,
  type ScriptLessonPack,
} from '../apps/learner-mobile/src/lessonModules';

function makePack(language: 'am' | 'om' = 'om'): ScriptLessonPack {
  const lesson = language === 'am'
    ? {
        id: 'fixture-family',
        title: 'Test-only family',
        status: 'approved' as const,
        reviewerId: 'fixture-reviewer',
        sources: ['fixture-source-a', 'fixture-source-b'],
        groupType: 'fidel-family' as const,
        symbols: [{
          id: 'fixture-fidel-symbol',
          label: '\u1200',
          accessibleLabel: 'Test fixture symbol',
          order: 1,
        }],
      }
    : {
        id: 'fixture-letters',
        title: 'Test-only letters',
        status: 'approved' as const,
        reviewerId: 'fixture-reviewer',
        sources: ['fixture-source-a', 'fixture-source-b'],
        groupType: 'qubee-letters' as const,
        symbols: [
          { id: 'fixture-letter', label: 'x', accessibleLabel: 'Test fixture letter' },
          { id: 'fixture-letter-two', label: 'y', accessibleLabel: 'Second test fixture letter' },
        ],
      };
  return {
    language,
    version: 'test-only-1',
    status: 'approved',
    authorId: 'fixture-author',
    reviewedAt: '2026-01-01T00:00:00.000Z',
    lessons: [lesson],
  };
}

describe('script lesson packs', () => {
  it('accepts structurally valid language-specific test fixtures', () => {
    expect(validateLessonPack(makePack('am'), 'am')).toEqual([]);
    expect(validateLessonPack(makePack('om'), 'om')).toEqual([]);

    const digraphPack = makePack('om');
    digraphPack.lessons[0].groupType = 'qubee-digraphs';
    digraphPack.lessons[0].symbols = [{
      id: 'fixture-digraph',
      label: 'ch',
      accessibleLabel: 'Test-only digraph',
    }];
    expect(validateLessonPack(digraphPack, 'om')).toEqual([]);
  });

  it('rejects draft content, mismatched languages, and self-review', () => {
    expect(validateLessonPack({ ...makePack(), status: 'draft' }, 'om'))
      .toContain('lesson pack: pack is not approved');
    expect(validateLessonPack(makePack('om'), 'am')).toContain('lesson pack: language mismatch');
    const selfReviewed = makePack();
    selfReviewed.lessons[0].reviewerId = selfReviewed.authorId;
    expect(validateLessonPack(selfReviewed, 'om'))
      .toContain('lessons[0]: author and reviewer must be different');
  });

  it('requires distinct provenance and a script-appropriate group', () => {
    const missingProvenance = makePack();
    missingProvenance.lessons[0].sources = ['single-source'];
    expect(validateLessonPack(missingProvenance, 'om'))
      .toContain('lessons[0]: at least two distinct sources are required');

    const wrongGroup = makePack('am');
    wrongGroup.lessons[0].groupType = 'qubee-letters';
    expect(validateLessonPack(wrongGroup, 'am'))
      .toContain('lessons[0]: lesson group does not match its language');
  });

  it('rejects malformed Fidel orders, Qubee digraphs, and remote audio', () => {
    const wrongFidelOrder = makePack('am');
    wrongFidelOrder.lessons[0].symbols[0].order = 8;
    expect(validateLessonPack(wrongFidelOrder, 'am'))
      .toContain('lessons[0].symbols[0]: Fidel order must be between 1 and 7');

    const duplicateFidelOrder = makePack('am');
    duplicateFidelOrder.lessons[0].symbols.push({
      id: 'fixture-fidel-symbol-two',
      label: '\u1201',
      accessibleLabel: 'Second test fixture symbol',
      order: 1,
    });
    expect(validateLessonPack(duplicateFidelOrder, 'am'))
      .toContain('lessons[0]: Fidel orders must be unique within a family');

    const malformedDigraph = makePack('om');
    malformedDigraph.lessons[0].groupType = 'qubee-digraphs';
    malformedDigraph.lessons[0].symbols = [{
      id: 'fixture-digraph',
      label: 'yz',
      accessibleLabel: 'Test fixture digraph',
    }];
    malformedDigraph.lessons[0].symbols[0].label = 'z';
    expect(validateLessonPack(malformedDigraph, 'om'))
      .toContain('lessons[0].symbols[0]: Qubee digraphs must contain two Latin characters');

    const remoteAudio = makePack();
    remoteAudio.lessons[0].symbols[0].audio = {
      status: 'available',
      path: 'https://example.com/audio.mp3',
      source: 'fixture',
      license: 'fixture',
      reviewerId: 'fixture-reviewer',
    };
    expect(validateLessonPack(remoteAudio, 'om'))
      .toContain('lessons[0].symbols[0]: audio must use a local pack path');

    remoteAudio.lessons[0].symbols[0].audio!.path = './audio/fixture.mp3';
    remoteAudio.lessons[0].symbols[0].audio!.reviewerId = remoteAudio.authorId;
    expect(validateLessonPack(remoteAudio, 'om'))
      .toContain('lessons[0].symbols[0]: audio author and reviewer must be different');

    const repeatedAudio = makePack();
    repeatedAudio.lessons[0].symbols.forEach((symbol) => {
      symbol.audio = {
        status: 'available',
        path: './audio/shared-fixture.mp3',
        source: 'fixture-audio-source',
        license: 'fixture-audio-license',
        reviewerId: 'fixture-reviewer',
      };
    });
    expect(validateLessonPack(repeatedAudio, 'om'))
      .toContain('lesson pack: audio paths must be unique per symbol');
  });

  it('does not load empty or malformed content', () => {
    expect(loadLessonPack({ ...makePack(), lessons: [] }, 'om')).toMatchObject({
      ok: false,
      errors: ['lesson pack: no approved lessons are available'],
    });
    expect(loadLessonPack(null, 'om')).toMatchObject({ ok: false });
  });
});

describe('local lesson progress', () => {
  it('records opened lessons and symbols once, scoped to language and pack version', () => {
    const storage = new Map<string, string>();
    const adapter = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => { storage.set(key, value); },
    };
    const pack = makePack();
    const initial = emptyLessonProgress('om', pack.version);
    const opened = recordLessonOpened(initial, 'fixture-letters');
    const seen = recordSymbolSeen(opened, 'fixture-letter');
    saveLessonProgress(adapter, seen);

    expect(recordSymbolSeen(seen, 'fixture-letter')).toEqual(seen);
    expect(loadLessonProgress(adapter, 'om', pack.version, pack)).toEqual({ ok: true, progress: seen });
    expect(loadLessonProgress(adapter, 'am', pack.version, makePack('am'))).toMatchObject({
      ok: true,
      progress: { language: 'am', seenSymbolIds: [] },
    });
    expect(loadLessonProgress(adapter, 'om', 'new-pack-version', pack)).toMatchObject({
      ok: true,
      progress: { packVersion: 'new-pack-version', seenSymbolIds: [] },
    });
  });

  it('rejects corrupt records and references not present in the approved pack', () => {
    const storage = new Map<string, string>();
    const adapter = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => { storage.set(key, value); },
    };
    const pack = makePack();
    const key = `semay.lesson-progress.om.${pack.version}`;
    storage.set(key, '{');
    expect(loadLessonProgress(adapter, 'om', pack.version, pack)).toMatchObject({ ok: false });

    storage.set(key, JSON.stringify({
      language: 'om',
      packVersion: pack.version,
      visitedLessonIds: ['unknown-lesson'],
      seenSymbolIds: [],
    }));
    expect(loadLessonProgress(adapter, 'om', pack.version, pack)).toMatchObject({
      ok: false,
      errors: ['Saved lesson progress does not match the approved lesson pack.'],
    });
  });
});
