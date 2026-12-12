import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, isDevMode, signal } from '@angular/core';

import { ar } from './ar';
import { Dictionary, Language, TranslationParams } from './dictionary';
import { en } from './en';

/**
 * Each language's name written in that language, for the language switch.
 * Not translated on purpose: a reader looks for their own language's name.
 */
export const LANGUAGE_NAMES: Readonly<Record<Language, string>> = {
  ar: 'العربية',
  en: 'English',
};

/** Only the chosen language is stored: no personal data, no token. */
const STORAGE_KEY = 'app.language';

/**
 * The project's translation mechanism: keeps the current language, sets `lang` and `dir` on <html>,
 * and resolves dotted keys (`HOME.TITLE`) from the TypeScript dictionaries.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly dictionaries: Readonly<Record<Language, Dictionary>> = { ar, en };
  private readonly current = signal<Language>(this.readStoredLanguage());

  readonly language = this.current.asReadonly();
  readonly direction = computed(() => (this.current() === 'ar' ? 'rtl' : 'ltr'));
  readonly otherLanguage = computed<Language>(() => (this.current() === 'ar' ? 'en' : 'ar'));

  constructor() {
    effect(() => {
      const root = this.document.documentElement;
      root.lang = this.current();
      root.dir = this.direction();
    });
  }

  toggle(): void {
    const next = this.otherLanguage();
    this.current.set(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage can be blocked (private mode): the choice then lasts for this visit only
    }
  }

  translate(key: string, params?: TranslationParams): string {
    const value = key
      .split('.')
      .reduce<unknown>(
        (node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined),
        this.dictionaries[this.current()],
      );

    if (typeof value !== 'string') {
      if (isDevMode()) {
        console.warn(`Missing translation key: ${key}`);
      }
      return key;
    }

    if (!params) {
      return value;
    }

    return value.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in params ? String(params[name]) : match,
    );
  }

  /** Formats a date for the current language (Arabic or English month names and digits). */
  formatDate(isoDate: string): string {
    const locale = this.current() === 'ar' ? 'ar-EG' : 'en-GB';
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(
      new Date(isoDate),
    );
  }

  private readStoredLanguage(): Language {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  }
}
