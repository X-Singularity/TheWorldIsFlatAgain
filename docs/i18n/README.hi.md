[सभी भाषाएँ / All languages](README.md) · [English README](README.en.md)

# TheWorldIsFlatAgain

**Linking The People All of The World Together Again!**

**असली दुनिया को रणनीति खेल की तरह।**

स्थिर दृश्यावलोकनों का एक परिवार (खेल नहीं) जो असली देशों और क्षेत्रों को बारी-आधारित 4X नक्शे
की तरह चित्रित करता है: ऊँचाई और भूमि आवरण से रंगे षट्कोणीय भूभाग, उपज बैनर वाले शहर,
संसाधन, अवसंरचना, लेंस, शहर दृश्य और सलाहकारों की परिषद। हर संख्या ऐप के भीतर **अल्मनैक**
में किसी सार्वजनिक स्रोत तक ले जाती है।

एक साझा ब्राउज़र इंजन, प्रत्येक क्षेत्र के लिए एक Python पाइपलाइन। ब्राउज़र सादे ES Modules
और Canvas 2D से बना है — कोई फ्रेमवर्क नहीं, कोई npm नहीं, कोई बिल्ड चरण नहीं। डेटा Python
पाइपलाइनें बनाती हैं जो सार्वजनिक स्रोतों से डाउनलोड करती हैं और जो लाती हैं उसे कैश करती हैं।

**लाइव:** <https://x-singularity.github.io/TheWorldIsFlatAgain/> — शामिल GitHub Pages
वर्कफ़्लो द्वारा `main` से परिनियोजित।

> **चीन को प्रोटोटाइप के रूप में परिनियोजित किया गया है।** इसका बनाया नक्शा डेटा कमिट और परोसा
> जाता है, लेकिन इसमें Aliyun DataV की प्रीफ़ेक्चर ज्यामिति शामिल है (केवल स्थानीय प्रोटोटाइप के
> लिए लाइसेंस प्राप्त) और यह नक्शा समीक्षा (审图号) से नहीं गुज़रा; सीमाएँ आधिकारिक चित्रण के
> अनुसार नहीं हैं। इसे तकनीकी डेमो मानें, आधिकारिक नक्शा नहीं। देखें
> [`NOTICE.md`](../../NOTICE.md)।

> यह अंग्रेज़ी README का अनुवाद है। किसी भी अंतर की स्थिति में अंग्रेज़ी संस्करण ही मान्य होगा।


**विश्व अवलोकन:** [मानचित्र खोलें](https://x-singularity.github.io/TheWorldIsFlatAgain/world/) — 175 देश और 20 क्षेत्रीय विज़ुअलाइज़र एक Winkel Tripel प्रक्षेपण मानचित्र पर। स्रोत: [`world/`](../../world/); `uv run python tools/build_world.py` से पुनर्निर्माण करें।

**वीज़ा गाइड:** [गाइड खोलें](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/) — मुख्यभूमि चीन के निवासियों के लिए वीज़ा क्षेत्र के अनुसार आधिकारिक पोर्टल, सामान्य श्रेणियाँ, आवेदन चरण, दस्तावेज़ सूची और व्यावहारिक नोट्स (MVP: अमेरिका, कनाडा, यूके, ईयू शेंगेन, ऑस्ट्रेलिया, न्यूज़ीलैंड, जापान, दक्षिण कोरिया)। स्रोत: [`visa/`](../../visa/).

अमेरिका गाइड में "अतिरिक्त पढ़ाई" के तहत [VisitTheUSA PDF](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/files/VisitTheUSA.pdf) भी शामिल है।

**योजना स्व-जाँच:** [स्व-जाँच खोलें](https://x-singularity.github.io/TheWorldIsFlatAgain/visa/plan.html) — कनाडा, ऑस्ट्रेलिया, यूके, न्यूज़ीलैंड, जापान, दक्षिण कोरिया और अमेरिका, हांगकांग और सिंगापुर में अध्ययन, कार्य, कुशल प्रवास और परिवार प्रायोजन के लिए उम्र, शिक्षा, भाषा, अनुभव और बजट से ब्राउज़र में ही सूचना छँटाई; यह पात्रता मूल्यांकन या कानूनी सलाह नहीं है और उत्तर अपलोड नहीं होते।

**नवीनतम रिलीज़:** [Releases](https://github.com/X-Singularity/TheWorldIsFlatAgain/releases/latest) — v0.5.x: विश्व अवलोकन, 175 देश, मोबाइल अनुकूलन और चीन का आधिकारिक 天地图 आधार-मानचित्र। रिलीज़ में साइट और स्रोत zip शामिल हैं।

## क्षेत्र

| id | क्षेत्र | स्थिति | साइट |
|---|---|---|---|
| `us` | संयुक्त राज्य अमेरिका | सार्वजनिक | `pipeline/` → `web/` से बनता है |
| `ca` | Canada | public | `regions/ca/` |
| `uk` | यूनाइटेड किंगडम | सार्वजनिक | `regions/uk/` |
| `eu` | Schengen Area (EU Schengen visa) | public | `regions/eu/` |
| `eur` | Other Europe (non-Schengen) | public | `regions/eur/` |
| `au` | Australia | public | `regions/au/` |
| `nz` | New Zealand | public | `regions/nz/` |
| `pac` | Pacific Islands | public | `regions/pac/` |
| `jp` | Japan | public | `regions/jp/` |
| `kr` | South Korea | public | `regions/kr/` |
| `hkmotw` | Taiwan, Hong Kong & Macao (paused) | paused | — |
| `china` | चीन | सार्वजनिक (प्रोटोटाइप) | `regions/china/` |
| `lac` | लैटिन अमेरिका और कैरिबियन (फ़ॉकलैंड द्वीप सहित) | सार्वजनिक | `regions/lac/` |
| `me` | मध्य पूर्व और काकेशस | सार्वजनिक | `regions/me/` |
| `afr` | अफ़्रीका (54 देश, 774 क्षेत्र) | सार्वजनिक | `regions/afr/` |
| `sas` | दक्षिण एशिया (8 देश, 142 क्षेत्र) | सार्वजनिक | `regions/sas/` |
| `sea` | दक्षिण-पूर्व एशिया (11 देश, ASEAN और तिमोर-लेस्ते) | सार्वजनिक | `regions/sea/` |
| `cas` | मध्य एशिया (5 देश, 47 क्षेत्र) | सार्वजनिक | `regions/cas/` |
| `rus` | रूस, बेलारूस और यूक्रेन | सार्वजनिक | `regions/rus/` |
| `mng` | मंगोलिया (22 क्षेत्र) | सार्वजनिक | `regions/mng/` |

## त्वरित शुरुआत

आपको [uv](https://docs.astral.sh/uv/) चाहिए; यह उपयुक्त Python (3.11+) ले आता है।

```bash
git clone https://github.com/X-Singularity/TheWorldIsFlatAgain.git
cd TheWorldIsFlatAgain

# अमेरिका साइट (कमिट किया गया डेटा ही पर्याप्त है):
uv run python -m pipeline serve                 # http://127.0.0.1:8765

# प्रत्येक सार्वजनिक क्षेत्र के लिए एक उपपथ वाला लैंडिंग पेज:
uv run python -m pipeline site build            # → _site/
uv run python -m pipeline site serve            # http://127.0.0.1:8765
```

`web/` और हर जोड़ी गई `_site/<region>/` आत्म-निर्भर स्थिर साइट हैं: इन्हें किसी भी स्थिर होस्ट
पर अपलोड करें, या `main` पर हर पुश पर शामिल GitHub Pages वर्कफ़्लो को यह करने दें।

## कमांड

```bash
# अमेरिका पाइपलाइन (केवल मानक लाइब्रेरी)
uv run python -m pipeline list
uv run python -m pipeline all                   # fetch → process → build → check
uv run python -m pipeline check                 # डेटा-गुणवत्ता गेट; FAIL पर 1 लौटाता है
uv run python -m pipeline serve                 # web/ परोसता है

# क्षेत्रीय पाइपलाइनें (pandas/numpy/shapely/h3/pypinyin चाहिए)
uv run --group regions python -m pipeline region list
uv run --group regions python -m pipeline region build uk
uv run --group regions python -m pipeline region all   uk eu   # fetch + build
uv run --group regions python -m pipeline region serve uk

# साइटें
uv run python -m pipeline site build            # सभी सार्वजनिक क्षेत्र → _site/
uv run python -m pipeline site build uk china   # नामित क्षेत्र, स्थानीय पूर्वावलोकन के लिए
uv run python -m pipeline site serve --port 8765
```

जोड़ते समय हर पेज के canonical / `og:url` / `og:image` को `SITE_BASE_URL` से फिर लिखा जाता है
(डिफ़ॉल्ट: इस रिपॉज़िटरी का Pages पता)। फ़ोर्क प्रकाशित करते समय इसे सेट करें:

```bash
SITE_BASE_URL=https://example.github.io/MyFork uv run python -m pipeline site build
```

## संरचना

```
pipeline/            साझा इंजन + अमेरिका पाइपलाइन
  core/              कैश डाउनलोड, प्रोजेक्शन, षट्कोण ग्रिड, परमाणु JSON, स्रोत आधार
  sources/           प्रत्येक अमेरिकी डेटा स्रोत के लिए एक मॉड्यूल (fetch → interim)
  build/             अमेरिकी डेटा को षट्कोण ग्रिड पर रखने वाले बिल्डर → web/data
  check.py           docs/DATA_CONTRACTS.md के अनुसार web/data सत्यापित करता है
  region.py          regions/*/ स्क्रिप्ट का डिस्पैचर
  site.py            साझा इंजन + हर क्षेत्र को _site/ में जोड़ता है
web/                 अमेरिका साइट: मूल usaciv इंजन + अमेरिकी डेटा
engine/              क्षेत्रीय साइटों के लिए साझा ब्राउज़र इंजन (बिना डेटा)
regions/<id>/        एक क्षेत्र: build/fetch स्क्रिप्ट, web/data, web/overrides, README
docs/                DATA_CONTRACTS.md, क्षेत्रीय नोट्स
tests/               केवल मानक लाइब्रेरी वाला unittest सूट
tools/               एकबारगी आयात/सहायक स्क्रिप्ट (रनटाइम पर आवश्यक नहीं)
.github/workflows/   GitHub Pages बिल्ड + परिनियोजन
```

क्षेत्रीय साइटें एक साझा `engine/` से जोड़ी जाती हैं: हर क्षेत्र केवल अपना बनाया `web/data/`
और इंजन से भिन्न फ़ाइलें (`web/overrides/`, जैसे `index.html`, `js/i18n.js`, `js/format.js`)
देता है। इससे रिपॉज़िटरी में JavaScript की दस प्रतियाँ नहीं रहतीं।

प्रवाह हमेशा **source → interim → builder → web/data** है। स्रोतों को षट्कोण या UI का कोई
ज्ञान नहीं; बिल्डर अपना आउटपुट साझा Albers सम-क्षेत्र षट्कोण ग्रिड पर रखते हैं; `check` गेट है।
ब्राउज़र पक्ष में एक छोटा ऐप API है जिस पर शहर दृश्य, सलाहकार और मैप लेयर बने हैं — क्षेत्रीय
ओवरराइड भी वही API उपयोग करते हैं। देखें
[`docs/DATA_CONTRACTS.md`](../../docs/DATA_CONTRACTS.md)。

## डेटा फिर से बनाना

कच्चे डाउनलोड साझा `data/raw/` कैश में रहते हैं (कमिट नहीं)। अमेरिका पाइपलाइन और क्षेत्रीय
पाइपलाइनें वही कैश और वही `sources → build` विचार उपयोग करती हैं, हालाँकि क्षेत्रीय स्क्रिप्ट
अभी स्वतंत्र हैं (देखें [`regions/README.md`](../../regions/README.md))।

```bash
uv run python -m pipeline all                                  # अमेरिका, लगभग 500 MB डाउनलोड
uv run --group regions python -m pipeline region all uk        # यूनाइटेड किंगडम
```

हर सार्वजनिक क्षेत्र का बनाया गया JSON कमिट है, इसलिए नया क्लोन बिना कुछ डाउनलोड किए परोस और
परिनियोजित कर सकता है।

## लाइसेंस

- **कोड:** MIT। देखें [`LICENSE`](../../LICENSE); अपस्ट्रीम सूचनाएँ और usaciv लाइसेंस
  [`NOTICE.md`](../../NOTICE.md) और [`LICENSES/`](../../LICENSES/) में हैं।
- **डेटा:** प्रत्येक प्रकाशक का लाइसेंस। कई में श्रेय आवश्यक है; कुछ संकलन CC BY-SA हैं।
  पूरी तालिका [`NOTICE.md`](../../NOTICE.md) में है।
- **चीन:** प्रोटोटाइप के रूप में परिनियोजित; कोई नक्शा समीक्षा नहीं, DataV-व्युत्पन्न
  ज्यामिति अनुरक्षक के जोखिम पर शामिल। देखें [`NOTICE.md`](../../NOTICE.md)।

## योगदान

सेटअप, डेटा नियम और PR अपेक्षाओं के लिए [`CONTRIBUTING.md`](../../CONTRIBUTING.md)
([हिन्दी](CONTRIBUTING.hi.md)) और क्षेत्र अनुबंध के लिए
[`regions/README.md`](../../regions/README.md) देखें। PR खोलने से पहले:

```bash
uv run python -m unittest discover -s tests
uv run python -m pipeline site build
```

चीन से जुड़े बदलाव परिनियोजन से पहले [`NOTICE.md`](../../NOTICE.md) के अनुरूप समीक्षा किए जाने चाहिए।

## श्रेय

Andrej Karpathy के [**usaciv**](https://karpathy.ai/usaciv/) (MIT) पर आधारित। क्षेत्रीय
पाइपलाइनें XSingularity के स्थानीय `chinaciv` प्रोटोटाइप से विकसित हुईं। डेटा श्रेय स्रोत के
अनुसार [`NOTICE.md`](../../NOTICE.md) और प्रत्येक साइट के अल्मनैक में सूचीबद्ध हैं।
