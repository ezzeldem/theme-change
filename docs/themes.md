# نظام الثيمات: تغيير شكل الموقع بعد البيلد

الملف ده بيشرح نظام الثيمات في المشروع: هو إيه، بنستخدمه ليه، اتعمل إزاي، وإزاي تستخدمه وتضيف عليه.

---

## 1. الفكرة في سطر

**بيلد واحد للموقع، وتقدر تغيّر ألوانه وخطوطه وصوره (اللوجو، صورة الصفحة الرئيسية، أيقونة التاب) من ملف واحد، من غير ما تبني المشروع تاني.**

```jsonc
// dist/front-rules-app/browser/assets/theme.config.jsonc
{
  "theme": "ocean-theme"
}
```

تغيّر الاسم ← تعمل ريفريش ← الموقع كله بيتحوّل للثيم الجديد.

---

## 2. بنستخدمه ليه؟

| الموقف | من غير النظام ده | بالنظام ده |
|---|---|---|
| نفس الموقع لأكتر من عميل، وكل عميل ليه ألوانه ولوجو | بيلد منفصل لكل عميل | **بيلد واحد**، وكل عميل يحط اسم ثيمه في الملف |
| العميل عايز يغيّر هويته البصرية | مطوّر يعدّل الكود ويبني ويرفع | تحط فولدر الثيم الجديد وتكتب اسمه |
| عايز تعرض على العميل أكتر من شكل | تبني كذا مرة | تبدّل الاسم في الملف وتعمل ريفريش |
| فريق النشر (DevOps) عايز يغيّر الثيم | لازم يرجع للمطوّرين | يعدّل ملف نصي واحد بس |

وده ماشي مع قواعد بلجن **front-end-rules**: ملفات الثيم CSS عادي مش بيدخل في البيلد، عشان يتبدّل بعده (القواعد STYLE-36 وSTYLE-56 وSTYLE-57).

---

## 3. الثيمات الموجودة

| الاسم | اللون الأساسي | الصورة الرئيسية | اللوجو |
|---|---|---|---|
| `original-theme` | أزرق `#2563EB` | لابتوب وشمس | ورقة نبات |
| `ocean-theme` | أزرق مخضر `#3A7D88` | مركب شراعي وأمواج | أمواج |
| `forest-theme` | أخضر `#3F835B` | جبال وأشجار | شجرة صنوبر |
| `royal-theme` | بنفسجي `#7C3AED` | هلال ونجوم | تاج |

اللون التاني (secondary) لكل ثيم: برتقالي، برتقالي، دهبي، وردي بالترتيب.

---

## 4. الثيم متكوّن من إيه؟

كل ثيم فولدر في `src/assets/themes/<اسم الثيم>/`:

```
ocean-theme/
├── theme/
│   ├── colors/
│   │   ├── colors.base.theme.css      ← "بذرة" اللون: 3 أرقام بس (الأهم)
│   │   └── colors.palette.theme.css   ← كل الدرجات محسوبة من البذرة (ثابت في كل الثيمات)
│   ├── fonts/
│   │   └── fonts.theme.css            ← الخطوط
│   └── custom.theme.css               ← أي تعديل خاص بالعميل ده بس
└── project-images/
    ├── hero.svg                       ← صورة الصفحة الرئيسية
    └── logos/
        ├── logo.svg                   ← اللوجو في الهيدر
        └── favicon.ico                ← أيقونة التاب
```

> ⚠️ **أسماء الملفات لازم تبقى نفسها بالظبط في كل الثيمات.** الكود بيطلب `hero.svg` و`logos/logo.svg`، فلو ثيم سمّى الصورة اسم تاني، مش هتظهر.

### إزاي الألوان بتتحسب؟

`colors.base.theme.css` فيه بذرة اللون بس:

```css
:root {
  --hue: 188.4;          /* درجة اللون على العجلة (0–360) */
  --saturation: 40%;     /* قوة اللون */
  --lightness: 38%;      /* فتاحة اللون */
}
```

و`colors.palette.theme.css` بيطلّع منها كل الدرجات:

```css
--main-color: hsla(var(--hue), var(--saturation), var(--lightness), 1);
--main-50:  hsla(var(--hue), var(--saturation), calc(var(--lightness) + 39%), 1);  /* أفتح درجة */
--main-700: hsla(var(--hue), var(--saturation), calc(var(--lightness) - 16%), 1);  /* أغمق */
```

يعني **الفرق بين ثيم وتاني في الألوان هو 3 أرقام**، والباقي بيتحسب لوحده.

> 💡 **اختيار اللون الأساسي:** الزراير مكتوب عليها أبيض فوق `--main-color`، والخلفيات الفاتحة هي `--main-50` (البذرة + 39%). فاللون لازم يعدّي شرطين:
> - التباين مع الأبيض **4.5 أو أكتر**، عشان النص يتقري.
> - فتاحته مش غامقة أوي، وإلا الخلفيات الفاتحة تطلع لون فاقع.
>
> لو اللون غامق (فتاحته تحت 35% تقريبًا)، قلّل التشبّع (saturation) عشان الدرجات الفاتحة تطلع هادية. ده اللي عملناه في ocean وforest.

---

## 5. اتعمل إزاي؟

### القاعدة الأولى: الكود مفيهوش ولا لون

أي كومبوننت أو صفحة بيستخدم **اسم المتغير** بس:

```scss
.c-button {
  background-color: var(--main-color);   // ✅ صح
  // background-color: #2563EB;          // ❌ ممنوع (والـ lint بيطلّعه خطأ)
}
```

عشان كده `styles.css` اللي بيطلع من البيلد مفيهوش ولا قيمة لون، والألوان كلها في ملفات الثيم.

### القاعدة التانية: صور العميل بتتكتب بـ `appThemeImage`

صورة بتتغيّر مع الثيم ماينفعش تتكتب بمسار ثابت:

```html
<!-- ✅ صح -->
<img appThemeImage="hero.svg" width="480" height="360" alt="...">

<!-- ❌ غلط: هتفضل صورة الثيم الأساسي دايمًا -->
<img src="assets/project-images/hero.svg">
```

`appThemeImage` directive صغيرة (`src/app/shared/directives/theme-image.ts`)، بتعمل حاجتين:
- **بتعرض صورة الثيم الحالي،** وبتتغيّر لوحدها لما الثيم يتبدّل.
- **لو الثيم ناقصه الصورة دي،** بتعرض نفس الصورة من الفولدر الشغال بدل ما تظهر مكسورة.

عشان تستخدمها، ضيف `ThemeImage` في `imports` بتاع الكومبوننت:

```ts
import { ThemeImage } from '../../shared/directives/theme-image';

@Component({ imports: [ThemeImage], … })
```

### index.html: الروابط موجودة بس مقفولة

```html
<link rel="preload" href="assets/theme.config.jsonc" as="fetch" crossorigin="anonymous">

<link rel="stylesheet" href="assets/scss/theme/colors/colors.base.theme.css" disabled>
<link rel="stylesheet" href="assets/scss/theme/colors/colors.palette.theme.css" disabled>
<link rel="stylesheet" href="assets/scss/theme/fonts/fonts.theme.css" disabled>
<link rel="stylesheet" href="assets/scss/theme/custom.theme.css" disabled>
```

- **الروابط الأربعة لازم تفضل هنا وبالترتيب ده،** و`custom.theme.css` آخر واحد، لأن البلجن بيطلب كده.
- **`disabled`** معناها إن المتصفح مش بيحمّلها لوحده. كده مش بيحمّل ثيم وبعدين يرميه ويحمّل غيره.
- **`preload`** بيخلي المتصفح يبدأ يحمّل ملف الإعداد من أول لحظة، مع باقي الملفات.

### ThemeService: اللي بيختار الثيم

الملف `src/app/core/theme/theme.service.ts`، ومربوط في `src/app/app.config.ts` بـ:

```ts
provideAppInitializer(() => inject(ThemeService).load()),
```

ده معناه إنه بيشتغل **قبل ما Angular يرسم أي صفحة**. خطواته:

```
الموقع بيفتح
   │
   ├─ فيه اسم ثيم محفوظ في الـ session بتاعة التاب ده؟
   │     ├─ أيوه ← يحمّل الثيم ده على طول، ويبص على ملف الإعداد في الخلفية
   │     └─ لأ   ← يقرا ملف الإعداد الأول
   │
   ├─ الملف اتقرا في أقل من 5 ثواني، ومكتوب صح، والاسم سليم؟ (حروف صغيرة وأرقام وشَرطة بس)
   ├─ يوجّه الروابط الأربعة لفولدر الثيم، ويشغّلها، ويستنى
   │     ├─ الأربع ملفات اتحمّلوا في أقل من 5 ثواني؟ ← الثيم ده هو اللي يظهر
   │     └─ ملف ناقص أو السيرفر بطيء أو ماردّش       ← الفولدر الشغال assets/scss/theme/
   │                                                  + رسالة في الـ Console بتقول ليه
   │
   ├─ يغيّر أيقونة التاب، والصور بتتغيّر لوحدها (appThemeImage)
   ├─ يحفظ الاسم والنسخة في sessionStorage
   └─ يرسم الصفحة
```

> **الموقع عمره ما بيفضل أبيض ولا من غير ألوان:** أي خطوة ليها مهلة 5 ثواني، والثيم مش بيتقبل غير لو ملفاته الأربعة كاملة.

**وطول ما الموقع مفتوح:** مع كل نقلة بين الصفحات، ولما ترجع للتاب، بيبعت طلب صغير لملف الإعداد. لو الاسم أو النسخة اتغيّروا، بيبدّل الثيم من غير ريفريش:
1. يحمّل ملفات الثيم الجديد الأول،
2. وبعد ما تخلص يشيل القديمة،

فالصفحة عمرها ما بتظهر من غير ألوان.

### ملف الإعداد

`src/assets/theme.config.jsonc`، وبيتنسخ كما هو للبيلد في `assets/theme.config.jsonc`:

```jsonc
// The website's theme, chosen after the build. Save, then refresh the page
// (a page that is already open also switches on its next page change).
{
  "theme": "original-theme",
  "version": "1"

  // ── Themes: copy a name (with its quotes) and paste it over the value of "theme" above ──
  //   "original-theme"   blue
  //   "ocean-theme"      teal
  //   "forest-theme"     green
  //   "royal-theme"      purple
  //   ""                 the files in assets/scss/theme/ and assets/project-images/ (the copy method)
  //
  // A new theme = a folder in assets/themes/: add its name to the list above.
  // "version": change it (e.g. "2") after editing a theme's files in place, so no browser keeps the old copy.
  // A mistake here never breaks the site: it shows the active theme and says why in the browser console (F12).
}
```

- **امتداده `.jsonc`** (JSON بالكومنتات)، عشان قائمة أسماء الثيمات تفضل مكتوبة جواه تحت الإعداد. الكود بيشيل الكومنتات قبل ما يقراه، وبيقبل كمان الفاصلة الزيادة قبل `}`.
- **`version`** بيتضاف لعناوين ملفات الثيم وصوره (`?v=1`). لو عدّلت ملفات ثيم موجود في مكانها، غيّر الرقم (مثلًا `"2"`)، فالمتصفحات والـ CDN يجيبوا النسخة الجديدة بدل اللي محفوظة عندهم. ومع الرقم الجديد، الصفحات المفتوحة بتتبدّل لوحدها كمان.

### الأمان والاعتمادية

- **اسم الثيم لازم يكون اسم فولدر بس** (`a-z` و`0-9` و`-`)، فمحدش يقدر يكتب مسار يطلع برّه `assets/themes/`. ونفس الكلام في `version`: حروف وأرقام و`. _ -` بس، 32 حرف بالكتير.
- **الـ session بيتحفظ فيها اسم الثيم ورقم النسخة بس.** مفيش أي بيانات شخصية، وبيتراجعوا تاني وهما بيتقروا.
- **أي مشكلة عمرها ما بتوقّع الموقع، وبيرجع للثيم الشغال، مع رسالة في الـ Console تبدأ بـ `[theme]` وتقول السبب.** المشاكل دي هي:
  - ملف الإعداد مش موجود، أو مكتوب غلط، أو بطيء.
  - الاسم غلط.
  - ثيم ناقص ملف.
  - السيرفر ماردّش.
- **صورة ناقصة في ثيم** بتتعرض بدالها نسخة الفولدر الشغال.
- **⚠️ ملفات الثيم كود، مش مجرد ألوان.** `custom.theme.css` بيقبل أي CSS، فممكن يخبّي زرار أو يغيّر نص أو يحط شكل مزيّف فوق الصفحة. **أي ثيم جاي من برّه الفريق يتراجع زي الكود، ويتعدّى على فحوصات البلجن (الجزء 8) قبل ما يترفع.** الثيم اللي بيتحط مباشرة في `dist` مش بيتعدّى على أي فحص لوحده.

---

## 6. إزاي تستخدمه

### أ. تغيّر الثيم بعد البيلد ← **الطريقة الأساسية**

1. افتح الملف:
   `dist/front-rules-app/browser/assets/theme.config.jsonc`
2. انسخ اسم الثيم اللي عايزه من القائمة اللي تحت (بعلامات التنصيص)، والصقه مكان قيمة `"theme"`:
   ```jsonc
   "theme": "ocean-theme",
   ```
3. احفظ واعمل ريفريش. ولو الموقع مفتوح، هيتغيّر لوحده أول ما تنتقل لصفحة تانية.

> ⚠️ **سيب الفاصلة اللي بعد الاسم،** لأن بعده سطر `"version"`. ولو غلطت في الملف، الموقع مش بيقع: بيرجع للفولدر الشغال (الجزء 6-ج).

> 💡 **الثيم ماتغيّرش؟** افتح الـ Console في المتصفح (`F12`). لو فيه مشكلة، هتلاقي رسالة تبدأ بـ `[theme]` بتقول السبب.

> 💡 **عدّلت ملفات ثيم موجود** (لون أو صورة) **من غير ما تغيّر اسمه؟** غيّر `"version"` لرقم جديد، عشان محدش يفضل شايف النسخة القديمة.

### ب. تختار الثيم الافتراضي قبل البيلد

عدّل `src/assets/theme.config.jsonc` (مش اللي في `dist`)، وبعدين ابني. **كل بيلد جديد بيكتب فوق الملف اللي في `dist`** بالنسخة اللي في `src`.

### ج. الطريقة القديمة: نسخ الملفات (لسه شغالة)

لو حطيت `"theme": ""` (فاضي)، الموقع بيقرا من الفولدر الشغال:
- `assets/scss/theme/` ← ملفات الألوان والخطوط
- `assets/project-images/` ← الصور

وتقدر تنسخ أي ثيم فوقه:

```powershell
$d="C:\Users\Ezz\Projects\front-rules-app\dist\front-rules-app\browser\assets"; Copy-Item "$d\themes\forest-theme\theme\*" "$d\scss\theme" -Recurse -Force; Copy-Item "$d\themes\forest-theme\project-images\*" "$d\project-images" -Recurse -Force
```

دي طريقة البلجن الأصلية، ومفيدة لو مش عايز ملف إعداد خالص.

### د. تضيف ثيم جديد

**قبل البيلد (الأفضل):**

1. اعمل الثيم بأمر البلجن، وهو اللي بيحسب البذرة من اللون:
   ```bash
   node ~/.claude/plugins/cache/front-end-rules/front-end-rules/0.5.0/scripts/scaffold.js add-theme --root "C:/Users/Ezz/Projects/front-rules-app" --name sunset-theme --primary "#B4532A" --secondary "#0EA5E9"
   ```
2. حط صوره في `src/assets/themes/sunset-theme/project-images/` **بنفس الأسماء:** `hero.svg` و`logos/logo.svg` و`logos/favicon.ico`.
3. ضيف اسمه للقائمة في `src/assets/theme.config.jsonc`:
   ```jsonc
   //   "sunset-theme"     orange
   ```
4. افحص بفحوصات البلجن (الجزء 8) وابني.

**بعد البيلد (من غير بيلد):**

1. انسخ فولدر الثيم كامل لـ `dist/front-rules-app/browser/assets/themes/sunset-theme/`.
2. ضيف اسمه للقائمة في `dist/.../assets/theme.config.jsonc`، وحطه في `"theme"`.

> ملاحظة: قائمة الثيمات اللي في ملف الإعداد **مش بتتحدّث لوحدها**. أي ثيم جديد ضيف اسمه بإيدك.

### هـ. تشغّل البيلد على جهازك

```powershell
Set-Location C:\Users\Ezz\Projects\front-rules-app
```

```powershell
npx ng build
```

```powershell
node serve-dist.js dist/front-rules-app/browser 4200
```

وافتح `http://localhost:4200`. السيرفر ده صغير، معمول للتجربة على الجهاز بس (`serve-dist.js` في جذر المشروع).

---

## 7. لما ترفع الموقع على سيرفر حقيقي

| المطلوب | ليه |
|---|---|
| `theme.config.jsonc` يتبعت بـ `Cache-Control: no-cache` | عشان التغيير يظهر على طول. من غيره المتصفح ممكن يفضل شايف النسخة القديمة |
| ملفات `assets/themes/` ممكن تتحفظ في الكاش عادي | لأن تغيير `"version"` في ملف الإعداد بيغيّر عناوينها (`?v=`)، فالنسخة الجديدة بتتجاب. **من غير ما تغيّر الرقم، التعديل ممكن مايوصلش** |
| السيرفر يرجّع `index.html` لأي مسار مش ملف (SPA fallback) | عشان `/about` و`/contact` يفتحوا لو اتكتبوا في العنوان مباشرة |
| السيرفر يبعت ملفات `.jsonc` عادي | بعض السيرفرات بتمنع الامتدادات اللي متعرفهاش. لو حصل، ضيف `.jsonc` كـ `application/json` |
| فولدر `assets/themes/` كامل يترفع | ده المخزن اللي الموقع بيقرا منه الثيمات |

مثال لـ IIS في `web.config`:

```xml
<staticContent>
  <mimeMap fileExtension=".jsonc" mimeType="application/json" />
</staticContent>
<location path="assets/theme.config.jsonc">
  <system.webServer>
    <staticContent>
      <clientCache cacheControlMode="DisableCache" />
    </staticContent>
  </system.webServer>
</location>
```

---

## 8. فحوصات البلجن

بعد أي تعديل في الثيمات أو الصور شغّل الفحوصات دي، وكلها لازم تطلع `0 finding(s)` أو `0 problem(s)`:

```powershell
Set-Location C:\Users\Ezz\Projects\front-rules-app; $P="$env:USERPROFILE\.claude\plugins\cache\front-end-rules\front-end-rules\0.5.0\scripts"; node "$P\run-checks.js" --root .; node "$P\theme-check.js" --root . --print; node "$P\assets.js" --root .; node "$P\foundation.js" check --root .
```

| الفحص | بيتأكد من إيه |
|---|---|
| `run-checks.js` | الـ lint وكل قواعد الكود (ألوان صريحة، كلاسات، ترجمة، إمكانية الوصول) |
| `theme-check.js` | ملفات الثيم كاملة ومكتوبة صح في كل الثيمات |
| `assets.js` | كل صورة أو خط متكتب في الكود موجود فعلًا |
| `foundation.js check` | هيكل المشروع، وروابط الثيم في `index.html`، ونسخ الملفات للبيلد |

---

## 9. لو حاجة مش شغالة

| اللي بيحصل | السبب غالبًا | الحل |
|---|---|---|
| غيّرت الاسم والموقع لسه على الثيم القديم | المتصفح محتفظ بنسخة قديمة من ملف الإعداد | `Ctrl+F5`، واتأكد من `Cache-Control: no-cache` على السيرفر |
| عدّلت ألوان ثيم والناس لسه شايفة القديمة | الملفات محفوظة في الكاش بنفس العنوان | غيّر `"version"` في ملف الإعداد لرقم جديد |
| الموقع رجع للثيم الأساسي بدل اللي اخترته | الاسم غلط، أو ملف الإعداد فيه غلطة، أو الثيم ناقصه ملف من الأربعة، أو السيرفر ماردّش في 5 ثواني | افتح الـ Console (`F12`): رسالة `[theme]` بتقول السبب بالظبط |
| الألوان اتغيّرت والصورة لأ (ظهرت صورة الثيم الأساسي) | الثيم مفيهوش الصورة، أو اسمها مختلف | حطها في الثيم بالاسم ده بالظبط: `hero.svg` و`logos/logo.svg` |
| صورة في صفحة جديدة مش بتتغيّر مع الثيم | متكتبة بمسار ثابت | استخدم `appThemeImage="..."` (الجزء 5) |
| لون في كومبوننت مش بيتغيّر مع الثيم | متكتب كقيمة صريحة | استخدم `var(--main-...)`، والـ lint هيطلّعها |
| عملت بيلد والثيم رجع للأساسي | البيلد كتب فوق الملف اللي في `dist` | عدّل `src/assets/theme.config.jsonc` قبل البيلد |

---

## 10. خريطة الملفات

| الملف | دوره |
|---|---|
| `src/assets/theme.config.jsonc` | ملف الإعداد (النسخة اللي بتدخل البيلد) |
| `src/assets/themes/<الاسم>/` | كل ثيم: ألوانه وخطوطه وصوره |
| `src/assets/scss/theme/` | الفولدر الشغال (للطريقة القديمة، ولما الاسم فاضي) |
| `src/assets/project-images/` | صور الفولدر الشغال |
| `src/index.html` | روابط الثيم الأربعة (`disabled`) والـ `preload` بتاع ملف الإعداد |
| `src/app/core/theme/theme.service.ts` | الكود اللي بيختار الثيم ويبدّله |
| `src/app/shared/directives/theme-image.ts` | `appThemeImage`: صورة بتتبع الثيم، وبديل لو ناقصة |
| `src/app/app.config.ts` | بيشغّل `ThemeService.load()` قبل رسم أول صفحة |
| `angular.json` | بينسخ ملفات الثيم والصور وملف الإعداد للبيلد كما هي من غير ما يدخّلها في البيلد |
| `serve-dist.js` | سيرفر صغير لتجربة البيلد على الجهاز |
