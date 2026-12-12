import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { LanguageService } from '../../core/i18n/language.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Card } from '../../shared/components/card/card';
import { Icon } from '../../shared/components/icon/icon';
import { PageHero } from '../../shared/components/page-hero/page-hero';

interface Post {
  readonly id: string;
  readonly date: string;
  readonly minutes: number;
  readonly titleKey: string;
  readonly excerptKey: string;
  readonly categoryKey: string;
}

@Component({
  selector: 'app-blog-page',
  imports: [TranslatePipe, Card, Icon, PageHero],
  templateUrl: './blog.html',
  styleUrl: './blog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogPage {
  protected readonly language = inject(LanguageService);

  protected readonly posts: readonly Post[] = [
    {
      id: 'b1',
      date: '2026-11-20',
      minutes: 6,
      titleKey: 'BLOG.POSTS.B1_TITLE',
      excerptKey: 'BLOG.POSTS.B1_EXCERPT',
      categoryKey: 'BLOG.POSTS.B1_CATEGORY',
    },
    {
      id: 'b2',
      date: '2026-10-08',
      minutes: 5,
      titleKey: 'BLOG.POSTS.B2_TITLE',
      excerptKey: 'BLOG.POSTS.B2_EXCERPT',
      categoryKey: 'BLOG.POSTS.B2_CATEGORY',
    },
    {
      id: 'b3',
      date: '2026-09-15',
      minutes: 7,
      titleKey: 'BLOG.POSTS.B3_TITLE',
      excerptKey: 'BLOG.POSTS.B3_EXCERPT',
      categoryKey: 'BLOG.POSTS.B3_CATEGORY',
    },
    {
      id: 'b4',
      date: '2026-08-02',
      minutes: 4,
      titleKey: 'BLOG.POSTS.B4_TITLE',
      excerptKey: 'BLOG.POSTS.B4_EXCERPT',
      categoryKey: 'BLOG.POSTS.B4_CATEGORY',
    },
  ];
}
