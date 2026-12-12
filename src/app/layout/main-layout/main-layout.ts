import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, skip } from 'rxjs';

import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';

/** The app shell: skip link, header, main region, footer. Moves focus to <main> after each navigation. */
@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Header, Footer, TranslatePipe],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  private readonly mainRegion = viewChild.required<ElementRef<HTMLElement>>('mainRegion');

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        skip(1),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.mainRegion().nativeElement.focus({ preventScroll: true }));
  }

  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.mainRegion().nativeElement.focus();
  }
}
