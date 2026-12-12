import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, skip } from 'rxjs';

/**
 * Edited after the build: `assets/theme.config.jsonc` → `{ "theme": "<folder name under assets/themes/>" }`.
 * JSON with comments, so the other theme names can sit in it as commented-out lines.
 */
const CONFIG_URL = 'assets/theme.config.jsonc';

/**
 * Turns the hand-edited JSONC into plain JSON: removes whole-line `//` comments, `/* *\/` blocks and a
 * trailing comma before `}` or `]` (easy to leave behind when swapping the commented lines).
 * Theme names never contain these characters, so no string is cut.
 */
function toPlainJson(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/,(\s*[}\]])/g, '$1');
}

/** The theme name this tab already loaded (sessionStorage: kept while the tab is open, gone when it closes). */
const SESSION_KEY = 'app.theme';

/** A theme name is a folder name only: no slashes or dots, so it can never point outside assets/themes/. */
const THEME_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The active theme folder that index.html links to (front-end-rules: swapped by copying files). */
const ACTIVE_FOLDER = 'assets/scss/theme/';
const ACTIVE_THEME_HREF = /^assets\/scss\/theme\/(.+)$/;

interface ThemeConfig {
  readonly theme?: unknown;
}

interface ThemeLink {
  link: HTMLLinkElement;
  /** The path inside the theme folder, e.g. `colors/colors.base.theme.css`. */
  readonly file: string;
}

/**
 * The theme, read from `assets/theme.config.jsonc` so it can be changed after the build.
 *
 * index.html keeps the four theme <link>s `disabled`, so the browser downloads nothing before we know the theme.
 * - First visit in a tab: read the config file, load that theme (or the active folder `assets/scss/theme/`
 *   when the name is empty or no such theme exists), and remember the name in sessionStorage.
 * - Later visits in the same tab: load the remembered theme at once, without waiting for the config file.
 * - While the site is open: the config file is checked again on every page change and when the tab
 *   comes back into view. A new name switches the theme live: the new files load first, then the old
 *   ones are removed, so the page is never shown without its colours.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);

  /** The theme folder under assets/themes/, or null for the active folder. */
  private readonly folder = signal<string | null>(null);
  private links: ThemeLink[] = [];
  private checking: Promise<void> | null = null;

  /** `imageUrl('hero.svg')` → the current theme's image, or the active copy. Updates when the theme changes. */
  imageUrl(file: string): string {
    const folder = this.folder();
    return folder ? `assets/themes/${folder}/project-images/${file}` : `assets/project-images/${file}`;
  }

  /** Runs once, from provideAppInitializer, before the first page is drawn. Never throws. */
  async load(): Promise<void> {
    this.links = this.findThemeLinks();
    const remembered = this.readSession();

    if (remembered !== undefined) {
      await this.apply(remembered);
      void this.checkForChange(false); // in the background, reusing the preloaded request: the page is not kept waiting
    } else {
      await this.apply(await this.readConfiguredName());
    }

    this.watchForChanges();
  }

  /** Reads the config file again and switches the theme if its name changed. */
  private checkForChange(fresh = true): Promise<void> {
    this.checking ??= (async () => {
      try {
        const name = await this.readConfiguredName(fresh);
        if (name !== this.folder()) {
          await this.apply(name);
        }
      } finally {
        this.checking = null;
      }
    })();
    return this.checking;
  }

  private watchForChanges(): void {
    this.router.events
      // skip(1): the first navigation is the page that just opened, already checked by load()
      .pipe(filter((event) => event instanceof NavigationEnd), skip(1))
      .subscribe(() => void this.checkForChange());

    this.document.addEventListener('visibilitychange', () => {
      if (this.document.visibilityState === 'visible') {
        void this.checkForChange();
      }
    });
  }

  /** Shows theme `name` (null = the active folder). Falls back to the active folder when that theme is missing. */
  private async apply(name: string | null): Promise<void> {
    let shown = name;
    if (!name || !(await this.swapLinks(`assets/themes/${name}/theme/`))) {
      shown = null;
      await this.swapLinks(ACTIVE_FOLDER);
    }
    this.folder.set(shown);
    this.setFavicon(shown);
    this.writeSession(shown);
  }

  /**
   * Points the theme links at `folder` and waits until its files have loaded.
   * The first time the links are only `disabled`, so they are enabled in place. Later, each link gets a
   * new copy right after it; the old one is removed only once the new files loaded (no flash, and
   * custom.theme.css stays the last stylesheet). Resolves false when the colours file is missing.
   */
  private async swapLinks(folder: string): Promise<boolean> {
    const firstTime = this.links.every(({ link }) => link.disabled);
    const next = this.links.map(({ link, file }) => {
      const target = firstTime ? link : (link.cloneNode() as HTMLLinkElement);
      const loaded = new Promise<boolean>((resolve) => {
        target.addEventListener('load', () => resolve(true), { once: true });
        target.addEventListener('error', () => resolve(false), { once: true });
      });
      target.setAttribute('href', folder + file);
      target.disabled = false;
      if (!firstTime) {
        link.after(target);
      }
      return { link, target, file, loaded };
    });

    const ok = (await Promise.all(next.map(({ loaded }) => loaded)))[0] ?? false;

    if (firstTime) {
      return ok;
    }
    if (!ok) {
      next.forEach(({ target }) => target.remove()); // keep the theme that is showing now
      return false;
    }
    next.forEach(({ link }) => link.remove());
    this.links = next.map(({ target, file }) => ({ link: target, file }));
    return true;
  }

  private async readConfiguredName(fresh = false): Promise<string | null> {
    try {
      // the first read is the same request as the <link rel="preload"> in index.html, so it is fetched once;
      // later reads ask the server again (a tiny 304 when nothing changed)
      const response = await fetch(CONFIG_URL, {
        mode: 'cors',
        credentials: 'same-origin',
        cache: fresh ? 'no-cache' : 'default',
      });
      if (!response.ok) {
        return null;
      }
      const config = JSON.parse(toPlainJson(await response.text())) as ThemeConfig;
      const name = typeof config.theme === 'string' ? config.theme.trim() : '';
      return THEME_NAME.test(name) ? name : null;
    } catch {
      return null;
    }
  }

  private findThemeLinks(): ThemeLink[] {
    const links = this.document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]');
    return Array.from(links).flatMap((link) => {
      const file = ACTIVE_THEME_HREF.exec(link.getAttribute('href') ?? '')?.[1];
      return file ? [{ link, file }] : [];
    });
  }

  private setFavicon(name: string | null): void {
    const href = name
      ? `assets/themes/${name}/project-images/logos/favicon.ico`
      : 'assets/project-images/logos/favicon.ico';
    this.document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute('href', href);
  }

  /** undefined = nothing remembered yet; null = the active folder. Only the theme name is stored. */
  private readSession(): string | null | undefined {
    try {
      const value = sessionStorage.getItem(SESSION_KEY);
      if (value === null) {
        return undefined;
      }
      return THEME_NAME.test(value) ? value : null;
    } catch {
      return undefined;
    }
  }

  private writeSession(name: string | null): void {
    try {
      sessionStorage.setItem(SESSION_KEY, name ?? '');
    } catch {
      // storage blocked (private mode): the theme still works, it is only read from the config file each visit
    }
  }
}
