# دليل التحويل: إزاي تخلّي أي مشروع Angular يغيّر الثيم بعد البيلد

الدليل ده بيمشّيك خطوة بخطوة، من مشروع ألوانه وصوره **مكتوبة جوه الكود**، لمشروع **بيغيّر ثيمه من ملف واحد بعد البيلد**، زي مشروع `front-rules-app`.

لو عايز تفهم النظام نفسه شغال إزاي، اقرا [themes.md](themes.md) الأول.

---

## الخريطة

النظام طبقتين، والتانية مبنية على الأولى:

| الطبقة | بتعمل إيه | مين بيعملها |
|---|---|---|
| **1. مشروع قابل للثيم** | الألوان في ملفات CSS منفصلة، والكود بيستخدم متغيرات بس، والصور في فولدر منفصل | بلجن **front-end-rules** (أو يدوي) |
| **2. التبديل بعد البيلد** | ملف `theme.config.jsonc` بيختار الثيم، وبيتحفظ في الـ session، وبيتبدّل وهو مفتوح | الكود اللي في الدليل ده (المرحلة 3) |

### إنت فين دلوقتي؟

| حالة مشروعك | ابدأ من |
|---|---|
| **مشروع جديد** لسه بتعمله | المرحلة 1-أ ← ثم المرحلة 3 |
| **مشروع موجود، ألوانه مكتوبة جوه الـ SCSS** (`#2563EB`، `$primary`…) | المرحلة 1-ب ← المرحلة 2 ← المرحلة 3 |
| **مشروع على البلجن بالفعل** (عنده `src/assets/scss/theme/` و`src/assets/themes/`)، بس بيتبدّل بالنسخ | **المرحلة 3 على طول** |

---

## المرحلة 0: قبل ما تبدأ

- [ ] **Angular 19 أو أحدث** عشان `provideAppInitializer`. لو أقدم، شوف الملاحظة في الخطوة 3-5.
- [ ] **بلجن front-end-rules متسطّب** في Claude Code:
  ```bash
  git clone https://github.com/ezzeldem/front-end-rules C:/Plugin/front-end-rules
  claude plugin marketplace add C:/Plugin/front-end-rules
  claude plugin install front-end-rules@front-end-rules
  ```
  وتتأكد إنه اتسطّب بـ `claude plugin list`.
- [ ] **المشروع على git، واعمل branch جديد للتحويل.** المرحلة 1-ب بتلمس ملفات كتير، فلازم تقدر ترجع.
- [ ] **المشروع بيتبني من غير أخطاء قبل ما تبدأ:**
  ```powershell
  npx ng build
  ```

---

## المرحلة 1: خلّي المشروع قابل للثيم

### 1-أ. مشروع جديد

جوه Claude Code، في فولدر المشروع:

```
/front-end-rules:init
```

البلجن بيسألك على اللون الأساسي والتاني (أو لينك Figma)، وبيعمل:
- فولدر الـ SCSS كامل في `src/assets/scss/`.
- ملفات الثيم الأربعة: `colors.base` و`colors.palette` و`fonts` و`custom`.
- أول ثيم في `src/assets/themes/original-theme/`.
- `angular.json` و`index.html` مضبوطين، والـ lint.

بعدها روح **المرحلة 3** على طول.

### 1-ب. مشروع موجود ألوانه جوه الكود

#### الخطوة 1: اعرف حجم الشغل

```
/front-end-rules:scan scss
```

ده بيفحص المشروع كله وبيكتب تقرير في `.front-end-rules/scss/report.md`. أهم حاجة فيه:
- **ألوان صريحة** في الكود (hex و`rgb()` وأسماء ألوان)، تحت STYLE-10/11.
- **صور العميل** متاخدة جوه البيلد (STYLE-57).
- **هيكل ناقص** (STYLE-48).

ولو عايز نظرة سريعة بإيدك:

```powershell
Select-String -Path src\**\*.scss,src\**\*.css -Pattern '#[0-9a-fA-F]{3,8}\b|rgba?\(' | Measure-Object
```

#### الخطوة 2: خلّي البلجن يصلّح

```
/front-end-rules:fix scss
```

ده بيمشي على مراحل، **ومن غير ما يغيّر شكل الموقع ولا بكسل واحد** (لو Playwright متسطّب، بيقارن صور قبل وبعد):

1. **Foundation:** يعمل الهيكل (`settings` و`tools` و`theme`…)، ويظبط `angular.json` و`index.html`.
2. **Colours:** يسألك على اللون الأساسي والتاني، ويحوّل كل لون صريح لمتغير:
   ```scss
   color: #1E40AF;                  // قبل
   color: var(--main-800);          // بعد
   ```
3. بعدها البادئات (`p-` و`c-` و`l-`) وباقي القواعد.

> 💡 لو مش عايز تشغّل كل المراحل مرة واحدة، تقدر تشغّل مرحلة لوحدها برقمها، مثلًا `/front-end-rules:fix scss 1`.

#### الخطوة 3 (لو هتعمل يدوي بدل البلجن)

1. اعمل ملفات الثيم الأربعة في `src/assets/scss/theme/`، بنفس الأسماء والفولدرات بالظبط:
   ```
   theme/colors/colors.base.theme.css
   theme/colors/colors.palette.theme.css
   theme/fonts/fonts.theme.css
   theme/custom.theme.css
   ```
   أسهل طريقة إنك تنسخهم من `front-rules-app`، وتغيّر 3 أرقام البذرة في `colors.base.theme.css`.
2. استبدل كل لون في الـ SCSS بأقرب متغير (`--main-*` و`--secondary-*` و`--neutral-*` و`--success-*`…).
3. **امسح أي `@use` أو `@import`** لملفات الثيم من الـ SCSS، لأنها لازم تتحمّل بـ `<link>` بس، مش تدخل البيلد.
4. شيلها من `styles` في `angular.json` لو موجودة.

---

## المرحلة 2: صور العميل

أي صورة بتتغيّر من عميل للتاني (اللوجو، صورة الهيرو، الـ favicon) لازم:

#### 1. تتنقل لفولدر الصور

```
src/assets/project-images/
├── hero.svg
└── logos/
    ├── logo.svg
    └── favicon.ico
```

#### 2. ماتتاخدش جوه البيلد

| فين | ممنوع ❌ | الصح ✅ |
|---|---|---|
| TypeScript | `import logo from '.../logo.svg'` | `theme.imageUrl('logos/logo.svg')` |
| الـ template | `<img src="assets/project-images/hero.svg">` | `<img [src]="theme.imageUrl('hero.svg')">` |
| SCSS | `background: url('.../hero.svg')` | انقل القاعدة لـ `custom.theme.css` في كل ثيم |

> ⚠️ المسار الثابت `assets/project-images/...` في الـ template **مش غلط مع البلجن**، لكنه **مش هيتبدّل** مع ملف الإعداد في المرحلة 3. لازم يبقى `theme.imageUrl(...)`.

#### 3. تلاقي الصور اللي محتاجة تتغيّر

```powershell
Select-String -Path src\app\**\*.html,src\app\**\*.ts,src\app\**\*.scss -Pattern 'project-images|\.svg|\.png|\.jpg'
```

---

## المرحلة 3: التبديل بعد البيلد

دي الطبقة اللي بتخلّي الثيم يتغيّر من ملف. **اعمل الخطوات بالترتيب.**

### 3-1. فولدر الثيمات

لازم يكون عندك على الأقل ثيم واحد في `src/assets/themes/`:

```
src/assets/themes/original-theme/
├── theme/          ← نسخة من الملفات الأربعة
└── project-images/ ← نسخة من الصور
```

لو البلجن عمله (المرحلة 1)، هتلاقيه موجود. لو لأ، انسخ `src/assets/scss/theme/` و`src/assets/project-images/` جوه فولدر باسم `original-theme`.

### 3-2. ملف الإعداد

اعمل `src/assets/theme.config.jsonc`:

```jsonc
// The website's theme. Change it after the build, then refresh the page (an open page also picks it up
// on its next page change). To switch: comment out the active line and uncomment another (Ctrl+/ in VS Code).
// A theme is a folder in assets/themes/: add a new theme's folder there, then its line here.
// "theme": "" uses the files in assets/scss/theme/ and assets/project-images/ (the copy method).
{
  "theme": "original-theme"
}
```

### 3-3. angular.json

في `projects.<اسم المشروع>.architect.build.options.assets`، اتأكد إن العناصر دي موجودة، وضيف آخر واحد (ملف الإعداد):

```json
{ "glob": "**/*", "input": "src/assets/scss/theme",     "output": "assets/scss/theme" },
{ "glob": "**/*", "input": "src/assets/project-images", "output": "assets/project-images" },
{ "glob": "**/*", "input": "src/assets/themes",         "output": "assets/themes" },
{ "glob": "**/*", "input": "src/assets/fonts",          "output": "assets/fonts" },
{
  "glob": "theme.config.jsonc",
  "input": "src/assets",
  "output": "assets",
  "ignore": ["scss/**"]
}
```

- **`ignore: ["scss/**"]`** مطلوب من البلجن (STYLE-48)، عشان ملفات `.scss` ماتتنسخش للبيلد.
- **لو عندك `test` في `angular.json`** بنفس قائمة الـ `assets`، ضيف نفس العنصر هناك كمان.
- **في `configurations.production.optimization`** لازم `"inlineCritical": false`:
  ```json
  "optimization": { "scripts": true, "styles": { "minify": true, "inlineCritical": false }, "fonts": true }
  ```

### 3-4. index.html

في `src/index.html`، الـ `<head>` يبقى كده. **غيّر سطرين بس:** ضيف `preload`، وضيف `disabled` على الروابط الأربعة.

```html
<head>
  <meta charset="utf-8">
  <title>…</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/x-icon" href="assets/project-images/logos/favicon.ico">
  <!-- read by ThemeService as early as possible: it names the theme folder to load -->
  <link rel="preload" href="assets/theme.config.jsonc" as="fetch" crossorigin="anonymous">
  <!-- theme files: "disabled" = not downloaded yet. ThemeService points them at the chosen theme
       (assets/theme.config.jsonc) or keeps this active folder, then enables them before the first page is drawn. -->
  <link rel="stylesheet" href="assets/scss/theme/colors/colors.base.theme.css" disabled>
  <link rel="stylesheet" href="assets/scss/theme/colors/colors.palette.theme.css" disabled>
  <link rel="stylesheet" href="assets/scss/theme/fonts/fonts.theme.css" disabled>
  <link rel="stylesheet" href="assets/scss/theme/custom.theme.css" disabled>
</head>
```

> ⚠️ **ماتغيّرش المسارات، ولا الترتيب.** و`custom.theme.css` لازم يفضل **آخر سطر** في `<head>`. الكود بيدوّر على الروابط اللي بتبدأ بـ `assets/scss/theme/`، والبلجن بيفحص الترتيب.

### 3-5. ThemeService

اعمل `src/app/core/theme/theme.service.ts` وحط فيه الكود ده كامل:

<details>
<summary>اضغط هنا عشان تشوف الكود (حوالي 220 سطر)</summary>

```ts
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
```

</details>

> **المصدر الأصلي:** `front-rules-app/src/app/core/theme/theme.service.ts`. لو اتعدّل هناك، انسخ النسخة الجديدة.

**لو مشروعك بيستخدم مسار تاني للـ SCSS** (مش `src/assets/scss`)، غيّر `ACTIVE_FOLDER` و`ACTIVE_THEME_HREF` بحيث يطابقوا الروابط اللي في `index.html`.

### 3-6. شغّله قبل أول صفحة

في `src/app/app.config.ts`:

```ts
import { ApplicationConfig, inject, provideAppInitializer } from '@angular/core';
import { ThemeService } from './core/theme/theme.service';

export const appConfig: ApplicationConfig = {
  providers: [
    // … الـ providers اللي عندك (لازم يكون فيهم provideRouter)
    // reads assets/theme.config.jsonc before the first page is drawn
    provideAppInitializer(() => inject(ThemeService).load()),
  ],
};
```

> **Angular 18 أو أقدم** (مفيش `provideAppInitializer`):
> ```ts
> import { APP_INITIALIZER } from '@angular/core';
> {
>   provide: APP_INITIALIZER,
>   useFactory: (theme: ThemeService) => () => theme.load(),
>   deps: [ThemeService],
>   multi: true,
> },
> ```
> ولو مفيش `signal` (قبل 16)، خلّي `folder` متغير عادي، واعمل `ChangeDetectorRef.markForCheck()` في الكومبوننتس اللي فيها صور.

> **لو المشروع مفيهوش Router**، امسح `watchForChanges` كله ما عدا `visibilitychange`.

### 3-7. استخدمه في الصور

في كل كومبوننت فيه صورة عميل:

```ts
import { ThemeService } from '../../core/theme/theme.service';

export class HomePage {
  protected readonly theme = inject(ThemeService);
}
```

```html
<img [src]="theme.imageUrl('hero.svg')" width="480" height="360" alt="…">
<img [src]="theme.imageUrl('logos/logo.svg')" width="32" height="32" alt="">
```

`imageUrl` بيقرا من signal، فالصور بتتغيّر لوحدها لما الثيم يتبدّل، حتى مع `OnPush`.

---

## المرحلة 4: ثيمات العملاء

لكل عميل:

```bash
node ~/.claude/plugins/cache/front-end-rules/front-end-rules/0.5.0/scripts/scaffold.js add-theme --root "<مسار المشروع>" --name client-a-theme --primary "#0E7490" --secondary "#F97316"
```

الأمر ده بينسخ `original-theme` (أو أي ثيم تحدده بـ `--from <اسمه>`)، **وبيغيّر بس** البذرة في `colors.base.theme.css` وفلاتر الأيقونات. بعدها:

1. **حط صور العميل** في `src/assets/themes/client-a-theme/project-images/`، بنفس الأسماء بالظبط.
2. **لو عنده خط أو تعديل خاص بيه،** في `fonts.theme.css` و`custom.theme.css` بتوع الثيم ده.
3. **ضيف سطره** في `src/assets/theme.config.jsonc`:
   ```jsonc
   // "theme": "client-a-theme"
   ```

> 💡 **اختبر اللون قبل ما تعتمده:** النص الأبيض على `--main-color` محتاج تباين **4.5 أو أكتر**، و`--main-50` (البذرة + 39%) لازم يطلع فاتح. اللون الغامق أوي بيطلّع خلفيات فاقعة، فقلّل التشبّع. التفاصيل في [themes.md](themes.md) الجزء 4.

---

## المرحلة 5: اتأكد إن كله تمام

### 5-1. البيلد والفحوصات

```powershell
npx ng build
```

```powershell
$P="$env:USERPROFILE\.claude\plugins\cache\front-end-rules\front-end-rules\0.5.0\scripts"; node "$P\run-checks.js" --root .; node "$P\theme-check.js" --root . --print; node "$P\assets.js" --root .; node "$P\foundation.js" check --root .
```

كلهم لازم يطلعوا `0 finding(s)` أو `0 problem(s)` أو `0 missing, 0 wiring`.

### 5-2. اختبار يدوي على البيلد (مش على `ng serve`)

شغّل البيلد بسيرفر عادي. تقدر تنسخ `serve-dist.js` من `front-rules-app`:

```powershell
node serve-dist.js dist/<اسم المشروع>/browser 4200
```

وجرّب الحالات دي واحدة واحدة. الملف اللي هتعدّله هو `dist/<اسم المشروع>/browser/assets/theme.config.jsonc`:

| # | اعمل كده | المفروض يحصل |
|---|---|---|
| 1 | افتح الموقع | الثيم الافتراضي، والـ Network فيه ملفات **ثيم واحد بس** |
| 2 | غيّر الاسم لثيم تاني واعمل ريفريش | الألوان واللوجو والصورة وأيقونة التاب اتغيّروا |
| 3 | غيّر الاسم **والموقع مفتوح**، وبعدين انتقل لصفحة تانية من القايمة | الثيم اتبدّل **من غير ريفريش** ومن غير ما الصفحة تفضل لحظة من غير ألوان |
| 4 | اعمل ريفريش تاني | `theme.config.jsonc` اتطلب **مرة واحدة بس** في الـ Network |
| 5 | اكتب اسم مش موجود (`"not-there"`) | الموقع ماوقعش، ورجع للفولدر الشغال |
| 6 | سيب فاصلة بعد الاسم (`"ocean-theme",`) | لسه شغال عادي |
| 7 | حط `"theme": ""` وانسخ ثيم فوق `assets/scss/theme/` و`assets/project-images/` | الثيم المنسوخ ظهر (الطريقة القديمة) |
| 8 | في الـ Console: `sessionStorage.getItem('app.theme')` | اسم الثيم الحالي |

---

## المرحلة 6: الرفع

| على السيرفر | ليه |
|---|---|
| `theme.config.jsonc` بـ `Cache-Control: no-cache` | التغيير يظهر على طول |
| `.jsonc` مسموح، ونوعه `application/json` | بعض السيرفرات (زي IIS) بترفض الامتدادات اللي متعرفهاش |
| أي مسار مش ملف يرجّع `index.html` | الصفحات الداخلية تفتح من العنوان مباشرة |
| فولدر `assets/themes/` يترفع كامل | فيه كل الثيمات |

مثال IIS (`web.config`) في [themes.md](themes.md) الجزء 7.

---

## الغلطات المشهورة

| الغلطة | النتيجة | الصح |
|---|---|---|
| `@use 'theme/colors...'` في الـ SCSS | الألوان دخلت البيلد ومبقتش بتتغيّر | ملفات الثيم بـ `<link>` بس |
| ملف الثيم في `styles` في `angular.json` | نفس اللي فوق | امسحه من `styles` |
| نسيت `disabled` على الروابط | المتصفح بيحمّل ثيمين | ضيف `disabled` على الأربعة |
| نسيت `preload` | الموقع أبطأ شوية في الفتح | ضيف سطر الـ `preload` |
| غيّرت مسار الروابط في `index.html` | `ThemeService` مش لاقيها، والثيم مش بيتغيّر | المسار يبدأ بـ `assets/scss/theme/`، أو عدّل `ACTIVE_THEME_HREF` |
| صورة بـ `src="assets/project-images/..."` | الصورة مش بتتغيّر مع الثيم | `[src]="theme.imageUrl('...')"` |
| صورة اسمها مختلف في ثيم | الصورة مش بتظهر في الثيم ده | نفس الأسماء في كل الثيمات |
| ملف الإعداد مش في `assets` في `angular.json` | مش موجود في البيلد، والموقع على الفولدر الشغال دايمًا | ضيف العنصر من 3-3 |
| بتختبر على `ng serve` بس | مش بتختبر اللي هيترفع فعلًا | اختبر على `dist` (5-2) |
| غيّرت الملف في `dist` وعملت بيلد | البيلد كتب فوقه | الافتراضي يتغيّر في `src/assets/theme.config.jsonc` |

---

## الملخص في سطور

1. **المشروع قابل للثيم:** `/front-end-rules:init` لو جديد، أو `/front-end-rules:scan scss` وبعدها `/front-end-rules:fix scss` لو موجود.
2. **الصور:** تتنقل لـ `project-images/`، وتتطلب بـ `theme.imageUrl()`.
3. **`src/assets/themes/<الاسم>/`:** ثيم واحد على الأقل.
4. **`src/assets/theme.config.jsonc`.**
5. **`angular.json`:** عنصر ملف الإعداد في `assets`، و`inlineCritical: false`.
6. **`index.html`:** سطر `preload`، و`disabled` على روابط الثيم الأربعة.
7. **`theme.service.ts`:** الكود كامل.
8. **`app.config.ts`:** `provideAppInitializer(() => inject(ThemeService).load())`.
9. **الثيمات:** `scaffold.js add-theme` لكل عميل، وتضيف صوره وسطره في ملف الإعداد.
10. **البيلد والفحوصات والجدول في 5-2، وبعدين الرفع.**
