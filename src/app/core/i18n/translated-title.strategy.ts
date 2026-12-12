import { Injectable, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

import { LanguageService } from './language.service';

/** Route `title` values are translation keys; the document title follows the current language. */
@Injectable({ providedIn: 'root' })
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly language = inject(LanguageService);
  private readonly pageKey = signal<string | null>(null);

  constructor() {
    super();
    effect(() => {
      const key = this.pageKey();
      if (key) {
        const page = this.language.translate(key);
        this.title.setTitle(this.language.translate('COMMON.TITLE_PATTERN', { page }));
      }
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.pageKey.set(this.buildTitle(snapshot) ?? null);
  }
}
