import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { TranslatePipe } from '../../../core/i18n/translate.pipe';

/** The page's <h1> band. Every inner page uses it once. Styles: the global c-page-hero component. */
@Component({
  selector: 'app-page-hero',
  imports: [TranslatePipe],
  templateUrl: './page-hero.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHero {
  readonly titleKey = input.required<string>();
  readonly leadKey = input<string>();
}
