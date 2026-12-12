import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { TranslatePipe } from '../../../core/i18n/translate.pipe';
import { Icon, IconName } from '../icon/icon';

/**
 * Content card: optional icon, title (at the heading level the page needs) and text, all from translation keys.
 * Extra content (badge, meta line) is projected. Styles: the global c-card component.
 */
@Component({
  selector: 'app-card',
  imports: [Icon, TranslatePipe],
  templateUrl: './card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Card {
  readonly titleKey = input.required<string>();
  readonly textKey = input<string>();
  readonly icon = input<IconName>();
  readonly headingLevel = input<2 | 3>(3);
}
