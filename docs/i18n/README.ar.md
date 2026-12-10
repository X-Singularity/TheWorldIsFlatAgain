[جميع اللغات / All languages](README.md) · [English README](../../README.md)

# TheWorldIsFlatAgain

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

> **الصين نموذج أولي محلي فقط.** لا تُحفظ بيانات الخريطة المولّدة في المستودع ولا يُنشر موقعها:
> فهي تستخدم هندسة المحافظات المرخّصة للنماذج المحلية فقط، ولم تخضع لمراجعة الخرائط (審圖號).
> راجع [`NOTICE.md`](../../NOTICE.md). أما بقية المناطق فتُنشر علنًا.

> هذه ترجمة لملف README الإنجليزي. عند الاختلاف، تكون النسخة الإنجليزية هي المرجع.

## المناطق

| id | المنطقة | الحالة | الموقع |
|---|---|---|---|
| `us` | الولايات المتحدة | عام | يُبنى من `pipeline/` → `web/` |
| `uk` | المملكة المتحدة | عام | `regions/uk/` |
| `eu` | أوروبا (EU27، EFTA، المملكة المتحدة، البلقان الغربية، مولدوفا/أوكرانيا/بيلاروسيا) | عام | `regions/eu/` |
| `na` | أمريكا الشمالية (الولايات المتحدة / كندا / المكسيك) | عام | `regions/na/` |
| `me` | الشرق الأوسط | عام | `regions/me/` |
| `sea` | جنوب شرق آسيا (11 دولة، ASEAN إضافة إلى تيمور الشرقية) | عام | `regions/sea/` |
| `jpkr` | اليابان وكوريا | عام | `regions/jpkr/` |
| `lac` | أمريكا اللاتينية والبحر الكاريبي | عام | `regions/lac/` |
| `anz` | أستراليا ونيوزيلندا | عام | `regions/anz/` |
| `rus` | روسيا وبيلاروسيا وأوكرانيا | عام | `regions/rus/` |
| `china` | الصين | **محلي فقط** | `regions/china/` (البيانات غير محفوظة) |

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
- **الصين:** محلي فقط؛ بلا مراجعة خرائط، وبلا إعادة توزيع لبيانات DataV. راجع
  [`NOTICE.md`](../../NOTICE.md).

## المساهمة

راجع [`CONTRIBUTING.md`](../../CONTRIBUTING.md) ([العربية](CONTRIBUTING.ar.md)) للإعداد وقواعد
البيانات وتوقعات طلبات الدمج، و[`regions/README.md`](../../regions/README.md) لاتفاقية المنطقة.
قبل فتح طلب دمج:

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

تبقى المساهمات المتعلقة بالصين محلية فقط.

## الشكر

مبني على [**usaciv**](https://karpathy.ai/usaciv/) لأندريه كارباثي (MIT). نشأت خطوط أنابيب
المناطق من نموذج `chinaciv` محلي من XSingularity. إسنادات البيانات مدرجة حسب المصدر في
[`NOTICE.md`](../../NOTICE.md) وفي التقويم داخل كل موقع.
