import { Pipe, PipeTransform, inject } from '@angular/core';

import { TranslationParams } from './dictionary';
import { LanguageService } from './language.service';

/**
 * `{{ 'HOME.TITLE' | t }}` or `{{ 'FOOTER.RIGHTS' | t: { year } }}`.
 * Impure so the text follows a language change; the lookup is a cheap object walk.
 */
@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(key: string, params?: TranslationParams): string {
    return this.language.translate(key, params);
  }
}
