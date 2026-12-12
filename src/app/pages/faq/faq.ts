import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { Accordion, AccordionItem } from '../../shared/widgets/accordion/accordion';

@Component({
  selector: 'app-faq-page',
  imports: [RouterLink, TranslatePipe, PageHero, Accordion],
  templateUrl: './faq.html',
  styleUrl: './faq.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FaqPage {
  protected readonly generalItems: readonly AccordionItem[] = [
    { id: 'q1', questionKey: 'FAQ.ITEMS.Q1', answerKey: 'FAQ.ITEMS.A1' },
    { id: 'q2', questionKey: 'FAQ.ITEMS.Q2', answerKey: 'FAQ.ITEMS.A2' },
    { id: 'q3', questionKey: 'FAQ.ITEMS.Q3', answerKey: 'FAQ.ITEMS.A3' },
  ];

  protected readonly serviceItems: readonly AccordionItem[] = [
    { id: 'q4', questionKey: 'FAQ.ITEMS.Q4', answerKey: 'FAQ.ITEMS.A4' },
    { id: 'q5', questionKey: 'FAQ.ITEMS.Q5', answerKey: 'FAQ.ITEMS.A5' },
    { id: 'q6', questionKey: 'FAQ.ITEMS.Q6', answerKey: 'FAQ.ITEMS.A6' },
  ];
}
