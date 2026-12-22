[جميع اللغات / All languages](README.md) · [English README](README.en.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**العالم الحقيقي كلعبة استراتيجية.**

مجموعة من أدوات العرض الثابتة (وليست ألعابًا) ترسم بلدانًا ومناطق حقيقية كخريطة 4X بنظام
الأدوار: تضاريس سداسية مرسومة من الارتفاع والغطاء الأرضي، ومدن ذات لافتات إنتاج، وموارد،
وبنية تحتية، وعدسات، وعرض للمدينة، ومجلس مستشارين. كل رقم يعود إلى مصدر عام في **التقويم
(Almanac)** داخل التطبيق.

محرك متصفح واحد مشترك، وخط أنابيب Python واحد لكل منطقة. المتصفح مبني من وحدات ES Modules
وCanvas 2D خالصة — بلا إطار عمل، وبلا npm، وبلا خطوة بناء. تُبنى البيانات بواسطة خطوط أنابيب
Python تنزّل من مصادر عامة وتخزّن ما تنزّله مؤقتًا.

**الموقع المباشر:** <https://x-singularity.github.io/TheWorldIsFlatAgain/> — يُنشر من `main`
بواسطة سير عمل GitHub Pages المرفق.

> **تُنشر الصين كنموذج أولي.** بيانات الخريطة المولّدة محفوظة وتُقدَّم، لكنها تتضمن هندسة
> المحافظات من Aliyun DataV (المرخّصة للنماذج المحلية فقط) ولم تخضع لمراجعة الخرائط (审图号)؛
> والحدود لا تتبع التمثيل الرسمي. تعامل معها كعرض تقني، لا كخريطة رسمية. راجع
> [`NOTICE.md`](../../NOTICE.md).

> هذه ترجمة لملف README الإنجليزي. عند الاختلاف، تكون النسخة الإنجليزية هي المرجع.


**نظرة عالمية:** [افتح الخريطة](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) — 175 دولة و20 مصورًا إقليميًا على خريطة واحدة بإسقاط Winkel Tripel. المصدر: [`world/`](../../world/)؛ أعد البناء باستخدام `uv run python tools/build_world.py`.

**أدلة التأشيرات:** [افتح الأدلة](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) — بوابات رسمية، فئات شائعة، خطوات التقديم، قوائم المستندات وملاحظات عملية حسب منطقة التأشيرة للمقيمين في البر الرئيسي الصيني (MVP: الولايات المتحدة، كندا، المملكة المتحدة، شنغن، أستراليا، نيوزيلندا، اليابان، كوريا الجنوبية). المصدر: [`visa/`](../../visa/).

يتضمن دليل الولايات المتحدة أيضًا [ملف VisitTheUSA PDF](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/files/VisitTheUSA.pdf) ضمن «قراءات إضافية».

**التقييم الذاتي للتخطيط:** [افتح التقييم الذاتي](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) — فرز معلوماتي محلي في المتصفح للدراسة والعمل والهجرة الماهرة والالتحاق بالأسرة في كندا وأستراليا والمملكة المتحدة ونيوزيلندا واليابان وكوريا الجنوبية والولايات المتحدة وهونغ كونغ وسنغافورة حسب العمر والتعليم واللغة والخبرة والميزانية؛ ليس تقييم أهلية ولا استشارة قانونية، ولا تُرفع الإجابات.

**أحدث إصدار:** [Releases](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest) — v0.5.x: نظرة عالمية، 175 دولة، تحسين الجوال، وخريطة 天地图 الرسمية للصين. يتضمن الإصدار الموقع والشيفرة المصدرية بصيغة zip.

## المناطق

| id | المنطقة | الحالة | الموقع |
|---|---|---|---|
| `us` | الولايات المتحدة | عام | يُبنى من `pipeline/` → `web/` |
| `ca` | Canada | عام | `regions/ca/` |
| `uk` | المملكة المتحدة | عام | `regions/uk/` |
| `eu` | Schengen Area (EU Schengen visa) | عام | `regions/eu/` |
| `eur` | Other Europe (non-Schengen) | عام | `regions/eur/` |
| `au` | Australia | عام | `regions/au/` |
| `nz` | New Zealand | عام | `regions/nz/` |
| `pac` | Pacific Islands | عام | `regions/pac/` |
| `jp` | Japan | عام | `regions/jp/` |
| `kr` | South Korea | عام | `regions/kr/` |
| `hkmotw` | Taiwan, Hong Kong & Macao (paused) | paused | — |
| `china` | الصين | عام (نموذج أولي) | `regions/china/` |
| `lac` | أمريكا اللاتينية والبحر الكاريبي (بما في ذلك جزر فوكلاند) | عام | `regions/lac/` |
| `me` | الشرق الأوسط والقوقاز | عام | `regions/me/` |
| `afr` | أفريقيا (54 دولة، 774 منطقة) | عام | `regions/afr/` |
| `sas` | جنوب آسيا (8 دول، 142 منطقة) | عام | `regions/sas/` |
| `sea` | جنوب شرق آسيا (11 دولة، ASEAN إضافة إلى تيمور الشرقية) | عام | `regions/sea/` |
| `cas` | آسيا الوسطى (5 دول، 47 منطقة) | عام | `regions/cas/` |
| `rus` | روسيا وبيلاروسيا وأوكرانيا | عام | `regions/rus/` |
| `mng` | منغوليا (22 منطقة) | عام | `regions/mng/` |

## البدء السريع

تحتاج إلى [uv](https://docs.astral.sh/uv/)؛ فهو يجلب إصدار Python المناسب (3.11+).

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# موقع الولايات المتحدة (البيانات المحفوظة تكفي):
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# صفحة رئيسية بمسار فرعي لكل منطقة عامة:
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/` وكل `_site/<region>/` مُجمَّع هما موقعان ثابتان مكتفيان بذاتهما: ارفعهما إلى أي استضافة
ثابتة، أو اترك سير عمل GitHub Pages المرفق يفعل ذلك عند كل دفعة إلى `main`.

## الأوامر

```bash
# خط أنابيب الولايات المتحدة (المكتبة القياسية فقط)
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # بوابة جودة البيانات؛ يخرج بالرمز 1 عند FAIL
uv run python -m pipeline serve                 # يقدّم web/

# خطوط أنابيب المناطق (تحتاج pandas/numpy/shapely/h3/pypinyin)
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# المواقع
uv run python -m pipeline site build            # كل المناطق العامة → _site/
uv run python -m pipeline site build uk china   # مناطق محددة، للمعاينة المحلية
uv run python -m pipeline site serve --port 8765
```

يعيد التجميع كتابة canonical / `og:url` / `og:image` لكل صفحة انطلاقًا من `SITE_BASE_URL`
(الافتراضي: عنوان Pages لهذا المستودع). اضبطه إذا نشرت نسخة متفرعة:

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## البنية

```
pipeline/            المحرك المشترك + خط أنابيب الولايات المتحدة
  core/              تنزيلات مخزّنة مؤقتًا، إسقاط، شبكة سداسية، JSON ذرّي، أساس المصادر
  sources/           وحدة لكل مصدر أمريكي (fetch → interim)
  build/             بنّاؤون يضعون البيانات الأمريكية على الشبكة السداسية → web/data
  check.py           يتحقق من web/data وفق docs/DATA_CONTRACTS.md
  region.py          موزّع سكربتات regions/*/
  site.py            يجمّع المحرك المشترك مع كل منطقة في _site/
web/                 موقع الولايات المتحدة: محرك usaciv الأصلي + بيانات الولايات المتحدة
engine/              محرك المتصفح المشترك لمواقع المناطق (بلا بيانات)
regions/<id>/        منطقة واحدة: سكربتات build/fetch، web/data، web/overrides، README
docs/                DATA_CONTRACTS.md، ملاحظات المناطق
tests/               حزمة unittest بالمكتبة القياسية فقط
tools/               سكربتات استيراد/مساعدة لمرة واحدة (غير مطلوبة وقت التشغيل)
.github/workflows/   بناء ونشر GitHub Pages
```

تُجمَّع مواقع المناطق من `engine/` مشترك واحد: كل منطقة تساهم فقط بـ`web/data/` المولّد لديها
وبالملفات التي تختلف عن المحرك (`web/overrides/`، مثل `index.html` و`js/i18n.js`
و`js/format.js`). وبذلك لا تبقى عشر نسخ من JavaScript في المستودع.

التدفق دائمًا هو **source → interim → builder → web/data**. لا تعرف المصادر شيئًا عن السداسيات
أو واجهة المستخدم؛ يضع البنّاؤون مخرجاتهم على شبكة سداسية Albers متساوية المساحة مشتركة؛
و`check` هو البوابة. في المتصفح توجد واجهة تطبيق صغيرة تُبنى عليها عرض المدينة والمستشارون
وطبقات الخريطة — وتستخدم تجاوزات المناطق الواجهة نفسها. راجع
[`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md).

## إعادة بناء البيانات

تعيش التنزيلات الخام في ذاكرة التخزين المؤقت المشتركة `data/raw/` (غير المحفوظة). يستخدم خط
أنابيب الولايات المتحدة وخطوط أنابيب المناطق الذاكرة نفسها والفكرة نفسها
`sources → build`، وإن كانت سكربتات المناطق مستقلة حاليًا (راجع
[`regions/README.md`](../../regions/README.md)).

```bash
uv run python -m pipeline all                                  # الولايات المتحدة، نحو 500 م.ب من التنزيلات
uv run --group regions python -m pipeline region all uk        # المملكة المتحدة
```

ملفات JSON المولّدة محفوظة لكل منطقة عامة، لذا يمكن لنسخة مستنسخة جديدة أن تقدّم وتنشر دون
تنزيل أي شيء.

## التراخيص

- **الشفرة:** MIT. راجع [`LICENSE`](../../LICENSE)؛ إشعارات المصدر الأعلى ورخصة usaciv في
  [`NOTICE.md`](../../NOTICE.md) و[`LICENSES/`](../../LICENSES/).
- **البيانات:** رخصة كل ناشر. كثير منها يتطلب الإسناد؛ وبعض المجموعات بترخيص CC BY-SA.
  الجدول الكامل في [`NOTICE.md`](../../NOTICE.md).
- **الصين:** تُنشر كنموذج أولي؛ بلا مراجعة خرائط، وتُضمَّن هندسة DataV المشتقة على
  مسؤولية المشرف. راجع [`NOTICE.md`](../../NOTICE.md).

## المساهمة

راجع [`CONTRIBUTING.md`](../../CONTRIBUTING.md) ([العربية](CONTRIBUTING.ar.md)) للإعداد وقواعد
البيانات وتوقعات طلبات الدمج، و[`regions/README.md`](../../regions/README.md) لاتفاقية المنطقة.
قبل فتح طلب دمج:

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

يجب مراجعة التغييرات المتعلقة بالصين وفق [`NOTICE.md`](../../NOTICE.md) قبل النشر.

## الشكر

مبني على [**usaciv**](https://karpathy.ai/usaciv/) لأندريه كارباثي (MIT). نشأت خطوط أنابيب
المناطق من نموذج `chinaciv` محلي من XSingularity. إسنادات البيانات مدرجة حسب المصدر في
[`NOTICE.md`](../../NOTICE.md) وفي التقويم داخل كل موقع.
