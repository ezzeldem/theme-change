import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ThemeService } from '../../core/theme/theme.service';
import { Card } from '../../shared/components/card/card';
import { Icon, IconName } from '../../shared/components/icon/icon';

interface Feature {
  readonly icon: IconName;
  readonly titleKey: string;
  readonly textKey: string;
}

interface Stat {
  readonly value: string;
  readonly labelKey: string;
}

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, TranslatePipe, Card, Icon],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  protected readonly theme = inject(ThemeService);

  protected readonly features: readonly Feature[] = [
    { icon: 'star', titleKey: 'HOME.FEATURES.QUALITY_TITLE', textKey: 'HOME.FEATURES.QUALITY_TEXT' },
    { icon: 'bolt', titleKey: 'HOME.FEATURES.SPEED_TITLE', textKey: 'HOME.FEATURES.SPEED_TEXT' },
    { icon: 'support', titleKey: 'HOME.FEATURES.SUPPORT_TITLE', textKey: 'HOME.FEATURES.SUPPORT_TEXT' },
  ];

  protected readonly stats: readonly Stat[] = [
    { value: '120+', labelKey: 'HOME.STATS.PROJECTS' },
    { value: '85', labelKey: 'HOME.STATS.CLIENTS' },
    { value: '8', labelKey: 'HOME.STATS.YEARS' },
    { value: '24', labelKey: 'HOME.STATS.EXPERTS' },
  ];
}
