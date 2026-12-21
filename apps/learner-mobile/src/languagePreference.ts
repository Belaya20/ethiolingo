import type { LanguageCode } from '../../../packages/shared-types/src/index';

const LANGUAGE_PREFERENCE_KEY = 'semay.learner.language';

export function loadLanguagePreference(storage: Pick<Storage, 'getItem'>): LanguageCode | null {
  const value = storage.getItem(LANGUAGE_PREFERENCE_KEY);
  return value === 'am' || value === 'om' ? value : null;
}

export function saveLanguagePreference(
  storage: Pick<Storage, 'setItem'>,
  language: LanguageCode,
): void {
  storage.setItem(LANGUAGE_PREFERENCE_KEY, language);
}
