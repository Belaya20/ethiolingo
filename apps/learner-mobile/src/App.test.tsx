import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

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
    expect(screen.getByText(/no lessons here just yet/i)).toBeTruthy();
    expect(screen.getByText(/reviewed amharic lessons will appear here/i)).toBeTruthy();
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
});
