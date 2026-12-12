<!-- front-end-rules:start -->
## UI rules (front-end-rules)
This project follows the team UI standards (the AXIS SCSS standard), enforced by the front-end-rules plugin.
- No Sass variables (`$x`) in project styles: colours `var(--main-500)` / `var(--neutral-200)` … from the theme palette, fonts from `fonts.theme.css`, a size as a custom property on the component block (`--sidebar-width: #{px(240)}`) or, when shared, on `html` in `elements/_index.scss`. Sass only in tools, `$breakpoints` and the colour maps.
- Rules: STYLE (SCSS/classes/theme), LANG (translation), SAFE (security), MEDIA (images/fonts),
  ACCESS (accessibility). Full text: the front-end-rules `rules/` files.
- Every SCSS file starts with `@charset "UTF-8";`, then `// @dependencies:` lines for the settings/tools it reads, then
  `@use "<path-to-root>/tools" as *;` (`@use "tools" as *;` in an Angular component style).
- Global SCSS lives in `src/assets/scss` (qSSOFront shape): `settings/`, `tools/` (`_px-to-rem.function.scss`, `_media-query.mixin.scss`, …),
  `components/_<name>.scss`, `utilities/` (`utilities.scss`; interaction, layout, typography, visual: backgrounds, colors, misc),
  `theme/` and the one entry `style.scss`; the reset is `generic/_reset.generic.scss` and the bare element rules
  `elements/_index.scss` (AXIS). There is no global `layout/` or
  `pages/`: a layout's or a page's styles stay in that Angular component's own `.scss`. Theme files (plain CSS):
  `colors/colors.base.theme.css` (seeds `--hue --saturation --lightness`, then `--hue-2 --saturation-2 --lightness-2`, icon filters),
  `colors/colors.palette.theme.css` (Primary + `--main-color`, Neutral, Success, Danger, Warning, Info, Global), `fonts/fonts.theme.css`,
  `custom.theme.css`; each theme in `src/assets/themes/<name>/theme/` has the same tokens in the same order.
- Sizes with `px(N)`, media queries with `mq()`, colors only with `var(--token)`, logical properties only (inline-size/block-size, never width/height),
  no `!important`, no IDs (except `custom.theme.css`, which uses ID selectors only), no `:host`, no `::ng-deep`, every class prefixed by its role (c- l- p- m- ctrl- o- u- is- has- js-).
- BEM always written nested inside the block with `&`: `.c-card { &__title { … } &-featured { … } }` — never a separate
  `.c-card__title {}` rule, never `--modifier`.
- Theme files are plain `.css` only (no `.scss` in `theme/` or `src/assets/themes/`). Theme files and `project-images/` are
  swapped after the build: never reference them from SCSS `url()`, TS imports or `angular.json` `styles` — use them from
  `custom.theme.css` or `<img src="assets/project-images/…">`. A black single-color icon `<img>` gets `u-filter-main-color` / `u-filter-secondary`.
- Apply the rules literally: do exactly what is asked and what the rules say — no extra exceptions, no stricter or looser
  reading, no invented names or values (they come from the rules and `.front-end-rules/profile.md`), no refactor or cleanup nobody
  asked for. A case the rules do not clearly cover is reported as needing a decision, with the rule ID.
- Never commit, branch or push unless the developer asks.
- Scan and fix per domain: `/front-end-rules:scan scss|access|lang|safe`, `/front-end-rules:fix <domain>`. Plans and reports live in
  `.front-end-rules/<domain>/`. Do not edit the `baseline.json` files by hand.
<!-- front-end-rules:end -->
