import { ChangeDetectionStrategy, Component } from '@angular/core';

import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { PageHero } from '../../shared/components/page-hero/page-hero';

interface Member {
  readonly id: string;
  readonly nameKey: string;
  readonly roleKey: string;
}

@Component({
  selector: 'app-team-page',
  imports: [TranslatePipe, PageHero],
  templateUrl: './team.html',
  styleUrl: './team.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamPage {
  // literal keys (not built at runtime) so the translation check can verify every one
  protected readonly members: readonly Member[] = [
    { id: 'm1', nameKey: 'TEAM.MEMBERS.M1_NAME', roleKey: 'TEAM.MEMBERS.M1_ROLE' },
    { id: 'm2', nameKey: 'TEAM.MEMBERS.M2_NAME', roleKey: 'TEAM.MEMBERS.M2_ROLE' },
    { id: 'm3', nameKey: 'TEAM.MEMBERS.M3_NAME', roleKey: 'TEAM.MEMBERS.M3_ROLE' },
    { id: 'm4', nameKey: 'TEAM.MEMBERS.M4_NAME', roleKey: 'TEAM.MEMBERS.M4_ROLE' },
    { id: 'm5', nameKey: 'TEAM.MEMBERS.M5_NAME', roleKey: 'TEAM.MEMBERS.M5_ROLE' },
    { id: 'm6', nameKey: 'TEAM.MEMBERS.M6_NAME', roleKey: 'TEAM.MEMBERS.M6_ROLE' },
  ];

  /** The first letter of the (translated) name, shown in the avatar circle. */
  protected initial(name: string): string {
    return name.trim().charAt(0);
  }
}
