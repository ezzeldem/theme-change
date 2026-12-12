import { Directive, computed, inject, input, signal } from '@angular/core';

import { ThemeService } from '../../core/theme/theme.service';

/**
 * A client image that follows the theme: `<img appThemeImage="hero.svg" …>`.
 * Shows `assets/themes/<theme>/project-images/<file>`; when that theme has no such file, it shows the
 * same file from the active folder (`assets/project-images/`) instead of a broken image.
 */
@Directive({
  selector: 'img[appThemeImage]',
  host: {
    '[src]': 'src()',
    '(error)': 'useActiveCopy()',
  },
})
export class ThemeImage {
  private readonly theme = inject(ThemeService);

  /** The path inside project-images/, e.g. `hero.svg` or `logos/logo.svg`. */
  readonly appThemeImage = input.required<string>();

  /** The theme image that failed to load, if any: only that exact URL is replaced, so a later theme is tried again. */
  private readonly brokenUrl = signal<string | null>(null);

  protected readonly src = computed(() => {
    const file = this.appThemeImage();
    const url = this.theme.imageUrl(file);
    return url === this.brokenUrl() ? this.theme.activeImageUrl(file) : url;
  });

  protected useActiveCopy(): void {
    const file = this.appThemeImage();
    const url = this.theme.imageUrl(file);
    // the active copy itself failing is left as it is: there is nothing further to fall back to
    if (url !== this.theme.activeImageUrl(file)) {
      this.brokenUrl.set(url);
    }
  }
}
