[جميع اللغات / All languages](README.md) · [English CONTRIBUTING](../../CONTRIBUTING.md)

# المساهمة

شكرًا لمساعدتك. TheWorldIsFlatAgain مجموعة من أدوات العرض الثابتة المبنية من بيانات عامة:
المتصفح مبني من وحدات ES Modules وCanvas 2D خالصة، وخطوط الأنابيب بلغة Python. لا يوجد npm
ولا خطوة بناء في المتصفح.

> هذه ترجمة لملف CONTRIBUTING الإنجليزي. عند الاختلاف، تكون النسخة الإنجليزية هي المرجع.

## الإعداد

تحتاج إلى [uv](https://docs.astral.sh/uv/)؛ فهو يجلب إصدار Python المناسب (3.11+).

```bash
uv sync                                  # المحرك + خط أنابيب الولايات المتحدة: المكتبة القياسية فقط
uv run --group regions …                 # خطوط أنابيب المناطق (pandas، numpy، shapely، h3، pypinyin، rasterio)
uv run --group regions --group landcover …   # اختياري: تنزيل/إعادة تشكيل الغطاء الأرضي
```

## التشغيل والاختبار

```bash
uv run python -m unittest discover -s tests   # أكثر من 180 اختبارًا، المكتبة القياسية
uv run python -m pipeline check               # بوابة جودة بيانات الولايات المتحدة (الرمز 1 عند FAIL)
uv run python -m pipeline serve               # موقع الولايات المتحدة
uv run python -m pipeline site build          # كل المناطق العامة → _site/
uv run python -m pipeline site serve          # الصفحة الرئيسية + كل المناطق العامة
```

## قواعد البيانات

- `data/raw/` ذاكرة تنزيل مشتركة لكل المناطق. **لا تحفظها في المستودع أبدًا.** لإعادة استخدام
  ذاكرة موجودة دون تنزيل من جديد، أنشئ رابطًا رمزيًا: `ln -s /path/to/raw data/raw`.
- تحفظ المناطق العامة ملفات `regions/<id>/web/data/*.json` المولّدة.
- **الصين محلية فقط.** لا تحفظ بياناتها المولّدة ولا تنشر موقعها. راجع
  [`NOTICE.md`](../../NOTICE.md) لأسباب DataV ومراجعة الخرائط.
- حافظ على إسناد كل مصدر في `NOTICE.md` الخاص بالموقع وفي التقويم داخل التطبيق. مواد CC BY
  تتطلب الإسناد؛ ومجموعات CC BY-SA تبقى مشتركة بالترخيص نفسه. الشفرة MIT؛ أما البيانات فلا.
- يجب أن تكون عمليات البناء حتمية: تشغيل البنّاء مرتين على الذاكرة نفسها يجب أن ينتج ملفات
  متطابقة. تجنّب التكرار غير المرتّب على set/dict الذي يغيّر المخرجات.

## إضافة منطقة

راجع [`regions/README.md`](../../regions/README.md) لاتفاقية المنطقة. باختصار: أنشئ
`regions/<id>/` مع `build_<id>.py` مستقل، و`region.json` (يحدد `site_title` و`default_lang`
عنوان الصفحة ولغة الواجهة)، والبيانات المولّدة تحت `web/data/`، والملفات التي تختلف عن
المحرك المشترك تحت `web/overrides/`. ثم:

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # معاينة محلية، بلا نشر
uv run python -m unittest discover -s tests
```

## طلبات الدمج

- موضوع واحد لكل طلب دمج؛ ويمكن أن تكون المنطقة الجديدة طلب دمج واحدًا.
- شغّل الاختبارات و`site build`، وأرفق لقطة شاشة للتغييرات المرئية.
- لا تغيّر `SITE_BASE_URL` الافتراضي؛ النسخ المتفرعة تتجاوزه عند التجميع.
- اذكر تغييرات مصدر البيانات أو الترخيص صراحةً.

بمساهمتك بالشفرة فإنك توافق على ترخيصها تحت MIT؛ ويجب أن تحتفظ مساهمات البيانات بترخيص
ناشرها.
