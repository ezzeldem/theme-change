import { ChangeDetectionStrategy, Component } from '@angular/core';

import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Card } from '../../shared/components/card/card';
import { IconName } from '../../shared/components/icon/icon';
import { PageHero } from '../../shared/components/page-hero/page-hero';

interface Service {
  readonly icon: IconName;
  readonly titleKey: string;
  readonly textKey: string;
}

interface Step {
  readonly titleKey: string;
  readonly textKey: string;
}

@Component({
  selector: 'app-services-page',
  imports: [TranslatePipe, Card, PageHero],
  templateUrl: './services.html',
  styleUrl: './services.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesPage {
  protected readonly services: readonly Service[] = [
    { icon: 'code', titleKey: 'SERVICES.ITEMS.WEB_TITLE', textKey: 'SERVICES.ITEMS.WEB_TEXT' },
    { icon: 'mobile', titleKey: 'SERVICES.ITEMS.MOBILE_TITLE', textKey: 'SERVICES.ITEMS.MOBILE_TEXT' },
    { icon: 'palette', titleKey: 'SERVICES.ITEMS.DESIGN_TITLE', textKey: 'SERVICES.ITEMS.DESIGN_TEXT' },
    { icon: 'cloud', titleKey: 'SERVICES.ITEMS.CLOUD_TITLE', textKey: 'SERVICES.ITEMS.CLOUD_TEXT' },
    { icon: 'shield', titleKey: 'SERVICES.ITEMS.SECURITY_TITLE', textKey: 'SERVICES.ITEMS.SECURITY_TEXT' },
    { icon: 'support', titleKey: 'SERVICES.ITEMS.SUPPORT_TITLE', textKey: 'SERVICES.ITEMS.SUPPORT_TEXT' },
  ];

  protected readonly steps: readonly Step[] = [
    { titleKey: 'SERVICES.PROCESS.DISCOVER_TITLE', textKey: 'SERVICES.PROCESS.DISCOVER_TEXT' },
    { titleKey: 'SERVICES.PROCESS.DESIGN_TITLE', textKey: 'SERVICES.PROCESS.DESIGN_TEXT' },
    { titleKey: 'SERVICES.PROCESS.BUILD_TITLE', textKey: 'SERVICES.PROCESS.BUILD_TEXT' },
    { titleKey: 'SERVICES.PROCESS.LAUNCH_TITLE', textKey: 'SERVICES.PROCESS.LAUNCH_TEXT' },
  ];
}
