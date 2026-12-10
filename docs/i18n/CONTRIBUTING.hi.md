[सभी भाषाएँ / All languages](README.md) · [English CONTRIBUTING](../../CONTRIBUTING.md)

# योगदान

मदद के लिए धन्यवाद। TheWorldIsFlatAgain सार्वजनिक डेटा से बने स्थिर दृश्यावलोकनों का एक
परिवार है: ब्राउज़र सादे ES Modules और Canvas 2D से बना है, पाइपलाइनें Python में हैं। न npm
है और न ब्राउज़र में कोई बिल्ड चरण।

> यह अंग्रेज़ी CONTRIBUTING का अनुवाद है। किसी भी अंतर की स्थिति में अंग्रेज़ी संस्करण ही मान्य
> होगा।

## सेटअप

आपको [uv](https://docs.astral.sh/uv/) चाहिए; यह उपयुक्त Python (3.11+) ले आता है।

```bash
uv sync                                  # इंजन + अमेरिका पाइपलाइन: केवल मानक लाइब्रेरी
uv run --group regions …                 # क्षेत्रीय पाइपलाइनें (pandas, numpy, shapely, h3, pypinyin, rasterio)
uv run --group regions --group landcover …   # वैकल्पिक: भूमि आवरण डाउनलोड/रीसैंपल
```

## चलाना और परखना

```bash
uv run python -m unittest discover -s tests   # 180+ परीक्षण, मानक लाइब्रेरी
uv run python -m pipeline check               # अमेरिका डेटा-गुणवत्ता गेट (FAIL पर 1 लौटाता है)
uv run python -m pipeline serve               # अमेरिका साइट
uv run python -m pipeline site build          # सभी सार्वजनिक क्षेत्र → _site/
uv run python -m pipeline site serve          # लैंडिंग पेज + सभी सार्वजनिक क्षेत्र
```

## डेटा नियम

- `data/raw/` सभी क्षेत्रों के लिए साझा डाउनलोड कैश है। **इसे कभी कमिट न करें।** बिना दोबारा
  डाउनलोड किए मौजूदा कैश दोबारा उपयोग करने के लिए सिम्लिंक बनाएँ:
  `ln -s /path/to/raw data/raw`।
- सार्वजनिक क्षेत्र अपना बनाया `regions/<id>/web/data/*.json` कमिट करते हैं।
- **चीन केवल स्थानीय है।** इसका बनाया डेटा कमिट न करें और इसकी साइट परिनियोजित न करें। DataV
  और नक्शा समीक्षा के कारणों के लिए [`NOTICE.md`](../../NOTICE.md) देखें।
- हर स्रोत का श्रेय साइट के `NOTICE.md` और ऐप के भीतर अल्मनैक में बनाए रखें। CC BY सामग्री में
  श्रेय आवश्यक है; CC BY-SA संकलन उसी लाइसेंस में साझा रहते हैं। कोड MIT है; डेटा नहीं।
- बिल्ड नियतात्मक होने चाहिए: एक ही कैश पर बिल्डर दो बार चलाने पर बिल्कुल वही फ़ाइलें मिलनी
  चाहिए। ऐसे अनियंत्रित set/dict पुनरावर्तन से बचें जो आउटपुट बदल दें।

## एक क्षेत्र जोड़ना

अनुबंध के लिए [`regions/README.md`](../../regions/README.md) देखें। संक्षेप में:
`regions/<id>/` बनाएँ, जिसमें एक स्वतंत्र `build_<id>.py`, एक `region.json`
(`site_title` और `default_lang` पेज शीर्षक और UI भाषा तय करते हैं), `web/data/` के तहत बनाया
डेटा, और साझा इंजन से भिन्न फ़ाइलें `web/overrides/` में हों। फिर:

```bash
uv run --group regions python -m pipeline region build <id>
uv run python -m pipeline site build <id>      # स्थानीय पूर्वावलोकन, कोई परिनियोजन नहीं
uv run python -m unittest discover -s tests
```

## पुल रिक्वेस्ट

- प्रति PR एक विषय; नया क्षेत्र एक ही PR हो सकता है।
- परीक्षण और `site build` चलाएँ, और दिखने वाले बदलावों के लिए स्क्रीनशॉट संलग्न करें।
- डिफ़ॉल्ट `SITE_BASE_URL` न बदलें; फ़ोर्क इसे जोड़ते समय ओवरराइड करते हैं।
- डेटा-स्रोत या लाइसेंस परिवर्तन स्पष्ट रूप से बताएँ।

कोड का योगदान करके आप इसे MIT लाइसेंस के अंतर्गत देने के लिए सहमत होते हैं; डेटा योगदान को
अपने प्रकाशक का लाइसेंस बनाए रखना चाहिए।
