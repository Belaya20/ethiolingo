import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App, { LearnerApp } from './App';
import type { ScriptLessonPack } from './lessonModules';

const testOnlyQubeePack: ScriptLessonPack = {
  language: 'om',
  version: 'test-only-1',
  status: 'approved',
  authorId: 'fixture-author',
  reviewedAt: '2026-01-01T00:00:00.000Z',
  lessons: [{
    id: 'fixture-lesson',
    title: 'Fixture lesson',
    status: 'approved',
    reviewerId: 'fixture-reviewer',
    sources: ['fixture-source-a', 'fixture-source-b'],
    groupType: 'qubee-letters',
    symbols: [
      { id: 'fixture-letter', label: 'x', accessibleLabel: 'Test fixture letter' },
      { id: 'fixture-letter-two', label: 'y', accessibleLabel: 'Second test fixture letter' },
    ],
  }],
};

const testOnlyAmharicPack: ScriptLessonPack = {
  language: 'am',
  version: 'test-only-1',
  status: 'approved',
  authorId: 'fixture-author',
  reviewedAt: '2026-01-01T00:00:00.000Z',
  lessons: [{
    id: 'fixture-family',
    title: 'Fixture Fidel family',
    status: 'approved',
    reviewerId: 'fixture-reviewer',
    sources: ['fixture-source-a', 'fixture-source-b'],
    groupType: 'fidel-family',
    symbols: [
      { id: 'fixture-order-one', label: '\u1200', accessibleLabel: 'First fixture symbol', order: 1 },
      { id: 'fixture-order-two', label: '\u1201', accessibleLabel: 'Second fixture symbol', order: 2 },
    ],
  }],
};

describe('learner application', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('starts with language choice, saves it, and opens Home', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /a new language/i })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /afaan oromo/i }));

    expect(screen.getByRole('heading', { name: /a little learning/i })).toBeTruthy();
    expect(window.localStorage.getItem('semay.learner.language')).toBe('om');
    expect(screen.getByRole('heading', { name: /Afaan Oromo\s*\/\s*Qubee/ })).toBeTruthy();
  });

  it('restores the saved language and allows changing it in Settings', () => {
    window.localStorage.setItem('semay.learner.language', 'am');
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /a little learning/i })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /settings/i }));
    fireEvent.click(within(screen.getByRole('group', { name: /learning language/i })).getByRole('button', { name: /afaan oromo/i }));

    expect(window.localStorage.getItem('semay.learner.language')).toBe('om');
    expect(within(screen.getByRole('group', { name: /learning language/i }))
      .getByRole('button', { name: /afaan oromo/i }).getAttribute('aria-pressed')).toBe('true');
  });

  it('shows an honest empty state for missing reviewed lessons and supports screen navigation', () => {
    window.localStorage.setItem('semay.learner.language', 'am');
    render(<App />);
    fireEvent.click(within(screen.getByRole('navigation', { name: /main navigation/i })).getByRole('button', { name: 'Lessons' }));

    expect(screen.getByRole('heading', { name: 'Lessons' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /no approved lessons available offline/i })).toBeTruthy();
    expect(screen.getByText(/only independently reviewed, approved amharic content/i)).toBeTruthy();
  });

  it('does not accept an unsupported saved language', () => {
    window.localStorage.setItem('semay.learner.language', 'ti');
    render(<App />);

    expect(screen.getByRole('heading', { name: /a new language/i })).toBeTruthy();
    const languageChoices = within(screen.getByRole('group', { name: /learning language/i }));
    expect(languageChoices.getByRole('button', { name: /amharic/i })).toBeTruthy();
    expect(languageChoices.getByRole('button', { name: /afaan oromo/i })).toBeTruthy();
  });

  it('keeps the language selection available and reports a storage write failure', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /amharic/i }));

    expect(screen.getByRole('alert').textContent).toMatch(/could not be saved/i);
    expect(screen.getByRole('heading', { name: /a new language/i })).toBeTruthy();
  });

  it('navigates approved lesson content, announces unavailable audio, and tracks visits locally', () => {
    window.localStorage.setItem('semay.learner.language', 'om');
    render(<LearnerApp packs={{ om: testOnlyQubeePack }} />);
    const navigation = within(screen.getByRole('navigation', { name: /main navigation/i }));
    fireEvent.click(navigation.getByRole('button', { name: 'Lessons' }));

    expect(screen.getByText('0 of 2 symbols opened · 0 of 1 lessons visited')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /fixture lesson/i }));
    fireEvent.click(screen.getByRole('button', { name: /open test fixture letter/i }));

    expect(screen.getByRole('status').textContent).toMatch(/audio not yet available/i);
    expect(screen.getByRole('button', { name: /open test fixture letter/i }).textContent).toContain('Opened');
    const saved = JSON.parse(window.localStorage.getItem('semay.lesson-progress.om.test-only-1') ?? '{}');
    expect(saved.visitedLessonIds).toEqual(['fixture-lesson']);
    expect(saved.seenSymbolIds).toEqual(['fixture-letter']);

    fireEvent.click(screen.getByRole('button', { name: /all lessons/i }));
    expect(screen.getByText('1 of 2 symbols opened · 1 of 1 lessons visited')).toBeTruthy();
  });

  it('does not render content from a lesson pack that fails approval validation', () => {
    window.localStorage.setItem('semay.learner.language', 'om');
    const draftPack = { ...testOnlyQubeePack, status: 'draft' as const };
    render(<LearnerApp packs={{ om: draftPack }} />);

    fireEvent.click(within(screen.getByRole('navigation', { name: /main navigation/i }))
      .getByRole('button', { name: 'Lessons' }));

    expect(screen.getByRole('heading', { name: /lesson pack unavailable/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /fixture lesson/i })).toBeNull();
  });

  it('organizes an approved Fidel family into its reviewed vowel orders', () => {
    window.localStorage.setItem('semay.learner.language', 'am');
    render(<LearnerApp packs={{ am: testOnlyAmharicPack }} />);
    fireEvent.click(within(screen.getByRole('navigation', { name: /main navigation/i }))
      .getByRole('button', { name: 'Lessons' }));
    fireEvent.click(screen.getByRole('button', { name: /fixture fidel family/i }));

    expect(screen.getByRole('group', { name: 'Order 1 symbols' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Order 2 symbols' })).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Order 3 symbols' })).toBeNull();
  });

  it('falls back to an accessible message if an approved local audio clip fails', () => {
    window.localStorage.setItem('semay.learner.language', 'om');
    const packWithLocalAudio: ScriptLessonPack = {
      ...testOnlyQubeePack,
      lessons: [{
        ...testOnlyQubeePack.lessons[0],
        symbols: [{
          ...testOnlyQubeePack.lessons[0].symbols[0],
          audio: {
            status: 'available',
            path: './audio/test-only.mp3',
            source: 'fixture-audio-source',
            license: 'fixture-audio-license',
            reviewerId: 'fixture-reviewer',
          },
        }],
      }],
    };
    render(<LearnerApp packs={{ om: packWithLocalAudio }} />);
    fireEvent.click(within(screen.getByRole('navigation', { name: /main navigation/i }))
      .getByRole('button', { name: 'Lessons' }));
    fireEvent.click(screen.getByRole('button', { name: /fixture lesson/i }));
    fireEvent.click(screen.getByRole('button', { name: /open test fixture letter/i }));
    fireEvent.error(document.querySelector('audio') as HTMLAudioElement);

    expect(screen.getByRole('status').textContent).toMatch(/audio not yet available/i);
  });

  it('reports when local visit progress cannot be saved', () => {
    window.localStorage.setItem('semay.learner.language', 'om');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });
    render(<LearnerApp packs={{ om: testOnlyQubeePack }} />);
    fireEvent.click(within(screen.getByRole('navigation', { name: /main navigation/i }))
      .getByRole('button', { name: 'Lessons' }));
    fireEvent.click(screen.getByRole('button', { name: /fixture lesson/i }));

    expect(screen.getByRole('alert').textContent).toMatch(/lesson progress could not be saved/i);
  });
});
