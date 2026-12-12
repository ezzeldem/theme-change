import { ChangeDetectionStrategy, Component } from '@angular/core';

import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Card } from '../../shared/components/card/card';
import { Icon } from '../../shared/components/icon/icon';
import { PageHero } from '../../shared/components/page-hero/page-hero';

interface Milestone {
  readonly year: string;
  readonly textKey: string;
}

@Component({
  selector: 'app-about-page',
  imports: [TranslatePipe, Card, Icon, PageHero],
  templateUrl: './about.html',
  styleUrl: './about.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  protected readonly valueKeys: readonly string[] = [
    'ABOUT.VALUES.CLARITY',
    'ABOUT.VALUES.QUALITY',
    'ABOUT.VALUES.ACCESSIBILITY',
    'ABOUT.VALUES.PARTNERSHIP',
  ];

  protected readonly milestones: readonly Milestone[] = [
    { year: '2018', textKey: 'ABOUT.HISTORY.Y2018' },
    { year: '2020', textKey: 'ABOUT.HISTORY.Y2020' },
    { year: '2023', textKey: 'ABOUT.HISTORY.Y2023' },
    { year: '2026', textKey: 'ABOUT.HISTORY.Y2026' },
  ];
}
