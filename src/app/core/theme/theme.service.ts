import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, skip } from 'rxjs';

/**
 * Edited after the build: `assets/theme.config.jsonc` →
 * `{ "theme": "<folder name under assets/themes/>", "version": "<any short text>" }`.
 * JSON with comments, so the other theme names can sit in it as commented-out lines.
 */
const CONFIG_URL = 'assets/theme.config.jsonc';

/** How long one step (reading the config file, loading a theme's files) may take before we give up on it. */
const TIMEOUT_MS = 5000;

/** The theme this tab already loaded (sessionStorage: kept while the tab is open, gone when it closes). */
const SESSION_KEY = 'app.theme';

/** A theme name is a folder name only: no slashes or dots, so it can never point outside assets/themes/. */
const THEME_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The version goes into a URL (`?v=`), so it is kept short and plain. */
const VERSION = /^[\w.-]{1,32}$/;

/** The active theme folder that index.html links to (front-end-rules: swapped by copying files). */
const ACTIVE_FOLDER = 'assets/scss/theme/';
const ACTIVE_IMAGES = 'assets/project-images/';
const ACTIVE_THEME_HREF = /^assets\/scss\/theme\/(.+)$/;

/** Which theme to show. `name: null` = the active folder. */
interface ThemeChoice {
  readonly name: string | null;
  /** Added as `?v=` to the theme's files, so a theme whose files were edited in place is not served from an old cache. */
  readonly version: string | null;
}

const ACTIVE: ThemeChoice = { name: null, version: null };

interface ThemeLink {
  link: HTMLLinkElement;
  /** The path inside the theme folder, e.g. `colors/colors.base.theme.css`. */
  readonly file: string;
}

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

function sameChoice(a: ThemeChoice, b: ThemeChoice): boolean {
  return a.name === b.name && a.version === b.version;
}

/** Short warnings for whoever edits the config file. Only theme names and file names, never user data (SAFE-08). */
function warn(message: string): void {
  console.warn(`[theme] ${message}`);
}

/**
 * The theme, read from `assets/theme.config.jsonc` so it can be changed after the build.
 *
 * index.html keeps the four theme <link>s `disabled`, so the browser downloads nothing before we know the theme.
 * - First visit in a tab: read the config file, load that theme, and remember the choice in sessionStorage.
 * - Later visits in the same tab: load the remembered theme at once, without waiting for the config file.
 * - While the site is open: the config file is checked again on every page change and when the tab
 *   comes back into view. A new name or version switches the theme live: the new files load first,
 *   then the old ones are removed, so the page is never shown without its colours.
 *
 * It never leaves the site broken: a theme is used only when ALL its four files load within the time limit;
 * otherwise (missing file, wrong name, broken config file, server too slow) the active folder is used.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);

  private readonly current = signal<ThemeChoice>(ACTIVE);
  private links: ThemeLink[] = [];
  private checking: Promise<void> | null = null;

  /** `imageUrl('hero.svg')` → the current theme's image, or the active copy. Updates when the theme changes. */
  imageUrl(file: string): string {
    const { name, version } = this.current();
    return name ? `assets/themes/${name}/project-images/${file}${this.query(version)}` : this.activeImageUrl(file);
  }

  /** The same image in the active folder: what the theme-image directive shows when a theme lacks the file. */
  activeImageUrl(file: string): string {
    return ACTIVE_IMAGES + file;
  }

  /** Runs once, from provideAppInitializer, before the first page is drawn. Never throws, never waits forever. */
  async load(): Promise<void> {
    this.links = this.findThemeLinks();
    const remembered = this.readSession();

    if (remembered) {
      await this.apply(remembered);
      void this.checkForChange(false); // in the background, reusing the preloaded request: the page is not kept waiting
    } else {
      await this.apply(await this.readConfig());
    }

    this.watchForChanges();
  }

  /** Reads the config file again and switches the theme if its name or version changed. */
  private checkForChange(fresh = true): Promise<void> {
    this.checking ??= (async () => {
      try {
        const wanted = await this.readConfig(fresh);
        if (!sameChoice(wanted, this.current())) {
          await this.apply(wanted);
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

  /** Shows the chosen theme. Falls back to the active folder when that theme cannot be loaded completely. */
  private async apply(choice: ThemeChoice): Promise<void> {
    let shown = choice;
    if (choice.name) {
      const folder = `assets/themes/${choice.name}/theme/`;
      if (!(await this.swapLinks(folder, choice.version))) {
        warn(`"${choice.name}" could not be loaded completely (a file is missing or too slow): using the active theme.`);
        shown = ACTIVE;
      }
    }
    if (!shown.name) {
      await this.swapLinks(ACTIVE_FOLDER, null);
    }
    this.current.set(shown);
    this.setFavicon(shown);
    this.writeSession(shown);
  }

  /**
   * Points the theme links at `folder` and waits until ALL its files have loaded (or the time limit passed).
   * The first time the links are only `disabled`, so they are enabled in place. Later, each link gets a
   * new copy right after it; the old one is removed only once every new file loaded (no flash, and
   * custom.theme.css stays the last stylesheet). Resolves false when any file failed or was too slow.
   */
  private async swapLinks(folder: string, version: string | null): Promise<boolean> {
    const firstTime = this.links.every(({ link }) => link.disabled);
    const next = this.links.map(({ link, file }) => {
      const target = firstTime ? link : (link.cloneNode() as HTMLLinkElement);
      const loaded = this.whenLoaded(target);
      target.setAttribute('href', folder + file + this.query(version));
      target.disabled = false;
      if (!firstTime) {
        link.after(target);
      }
      return { link, target, file, loaded };
    });

    const ok = (await Promise.all(next.map(({ loaded }) => loaded))).every(Boolean);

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

  /** true when the stylesheet loaded, false when it failed or did not answer within TIMEOUT_MS. */
  private whenLoaded(link: HTMLLinkElement): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => resolve(false), TIMEOUT_MS);
      const done = (ok: boolean) => {
        clearTimeout(timer);
        resolve(ok);
      };
      link.addEventListener('load', () => done(true), { once: true });
      link.addEventListener('error', () => done(false), { once: true });
    });
  }

  /** The theme the config file asks for. Any problem → the active folder, with a warning that says why. */
  private async readConfig(fresh = false): Promise<ThemeChoice> {
    let text: string;
    try {
      // the first read is the same request as the <link rel="preload"> in index.html, so it is fetched once;
      // later reads ask the server again (a tiny 304 when nothing changed)
      const response = await fetch(CONFIG_URL, {
        mode: 'cors',
        credentials: 'same-origin',
        cache: fresh ? 'no-cache' : 'default',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) {
        warn(`${CONFIG_URL} was not found (${response.status}): using the active theme.`);
        return ACTIVE;
      }
      text = await response.text();
    } catch {
      warn(`${CONFIG_URL} could not be read (no answer within ${TIMEOUT_MS / 1000}s): using the active theme.`);
      return ACTIVE;
    }

    let config: { theme?: unknown; version?: unknown };
    try {
      config = JSON.parse(toPlainJson(text)) as typeof config;
    } catch {
      warn(`${CONFIG_URL} is not valid (check the braces and that only one "theme" line is not commented): using the active theme.`);
      return ACTIVE;
    }

    const name = typeof config.theme === 'string' ? config.theme.trim() : '';
    const version = typeof config.version === 'string' || typeof config.version === 'number' ? String(config.version).trim() : '';
    if (name && !THEME_NAME.test(name)) {
      warn(`"${name.slice(0, 40)}" is not a theme folder name (lowercase letters, digits and "-" only): using the active theme.`);
      return ACTIVE;
    }
    return { name: name || null, version: name && VERSION.test(version) ? version : null };
  }

  private findThemeLinks(): ThemeLink[] {
    const links = this.document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]');
    return Array.from(links).flatMap((link) => {
      const file = ACTIVE_THEME_HREF.exec(link.getAttribute('href') ?? '')?.[1];
      return file ? [{ link, file }] : [];
    });
  }

  private setFavicon({ name, version }: ThemeChoice): void {
    const href = name
      ? `assets/themes/${name}/project-images/logos/favicon.ico${this.query(version)}`
      : `${ACTIVE_IMAGES}logos/favicon.ico`;
    this.document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute('href', href);
  }

  private query(version: string | null): string {
    return version ? `?v=${encodeURIComponent(version)}` : '';
  }

  /** null = nothing remembered yet. Only the theme name and version are stored, and checked again when read. */
  private readSession(): ThemeChoice | null {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (raw === null) {
        return null;
      }
      const saved = JSON.parse(raw) as { name?: unknown; version?: unknown };
      const name = typeof saved.name === 'string' && THEME_NAME.test(saved.name) ? saved.name : null;
      const version = typeof saved.version === 'string' && VERSION.test(saved.version) ? saved.version : null;
      return { name, version: name ? version : null };
    } catch {
      return null;
    }
  }

  private writeSession(choice: ThemeChoice): void {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(choice));
    } catch {
      // storage blocked (private mode): the theme still works, it is only read from the config file each visit
    }
  }
}
