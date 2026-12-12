import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Card } from '../../shared/components/card/card';
import { PageHero } from '../../shared/components/page-hero/page-hero';

type Category = 'WEB' | 'MOBILE' | 'DESIGN';
type Filter = 'ALL' | Category;

interface Project {
  readonly id: string;
  readonly category: Category;
  readonly titleKey: string;
  readonly textKey: string;
}

@Component({
  selector: 'app-projects-page',
  imports: [TranslatePipe, Card, PageHero],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsPage {
  protected readonly filters: readonly { readonly id: Filter; readonly labelKey: string }[] = [
    { id: 'ALL', labelKey: 'PROJECTS.FILTERS.ALL' },
    { id: 'WEB', labelKey: 'PROJECTS.FILTERS.WEB' },
    { id: 'MOBILE', labelKey: 'PROJECTS.FILTERS.MOBILE' },
    { id: 'DESIGN', labelKey: 'PROJECTS.FILTERS.DESIGN' },
  ];

  protected readonly categoryLabelKeys: Readonly<Record<Category, string>> = {
    WEB: 'PROJECTS.FILTERS.WEB',
    MOBILE: 'PROJECTS.FILTERS.MOBILE',
    DESIGN: 'PROJECTS.FILTERS.DESIGN',
  };

  private readonly projects: readonly Project[] = [
    { id: 'p1', category: 'WEB', titleKey: 'PROJECTS.ITEMS.P1_TITLE', textKey: 'PROJECTS.ITEMS.P1_TEXT' },
    { id: 'p2', category: 'MOBILE', titleKey: 'PROJECTS.ITEMS.P2_TITLE', textKey: 'PROJECTS.ITEMS.P2_TEXT' },
    { id: 'p3', category: 'WEB', titleKey: 'PROJECTS.ITEMS.P3_TITLE', textKey: 'PROJECTS.ITEMS.P3_TEXT' },
    { id: 'p4', category: 'DESIGN', titleKey: 'PROJECTS.ITEMS.P4_TITLE', textKey: 'PROJECTS.ITEMS.P4_TEXT' },
    { id: 'p5', category: 'MOBILE', titleKey: 'PROJECTS.ITEMS.P5_TITLE', textKey: 'PROJECTS.ITEMS.P5_TEXT' },
    { id: 'p6', category: 'WEB', titleKey: 'PROJECTS.ITEMS.P6_TITLE', textKey: 'PROJECTS.ITEMS.P6_TEXT' },
  ];

  protected readonly activeFilter = signal<Filter>('ALL');
  protected readonly visibleProjects = computed(() => {
    const filter = this.activeFilter();
    return filter === 'ALL' ? this.projects : this.projects.filter((project) => project.category === filter);
  });

  protected selectFilter(filter: Filter): void {
    this.activeFilter.set(filter);
  }
}
