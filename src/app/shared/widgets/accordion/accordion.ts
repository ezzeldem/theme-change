import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

import { TranslatePipe } from '../../../core/i18n/translate.pipe';
import { Icon } from '../../components/icon/icon';

export interface AccordionItem {
  readonly id: string;
  readonly questionKey: string;
  readonly answerKey: string;
}

/**
 * Disclosure accordion (WAI-ARIA pattern): each question is a <button> inside a heading,
 * with aria-expanded / aria-controls, and its answer is a labelled region.
 */
@Component({
  selector: 'app-accordion',
  imports: [Icon, TranslatePipe],
  templateUrl: './accordion.html',
  styleUrl: './accordion.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Accordion {
  readonly items = input.required<readonly AccordionItem[]>();
  private readonly openIds = signal<ReadonlySet<string>>(new Set());

  protected isOpen(id: string): boolean {
    return this.openIds().has(id);
  }

  protected toggle(id: string): void {
    this.openIds.update((ids) => {
      const next = new Set(ids);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }
}
