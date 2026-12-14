# Language change confirmation: one new UI string for all 40 translations.
# Run: python scripts/i18n/v1101.py
import json, os

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
KEY = "Change the language to {language}?"
T = """
ar|هل تريد تغيير اللغة إلى {language}؟
bg|Да се смени ли езикът на {language}?
bn|ভাষা বদলে {language} করবেন?
cs|Změnit jazyk na {language}?
da|Skift sprog til {language}?
de|Sprache auf {language} ändern?
el|Αλλαγή γλώσσας σε {language};
es|¿Cambiar el idioma a {language}?
et|Kas muuta keeleks {language}?
fa|زبان به {language} تغییر کند؟
fi|Vaihdetaanko kieleksi {language}?
fr|Changer la langue pour {language} ?
he|לשנות את השפה ל{language}?
hi|भाषा बदलकर {language} करें?
hr|Promijeniti jezik u {language}?
hu|Legyen a nyelv: {language}?
id|Ubah bahasa ke {language}?
it|Cambiare la lingua in {language}?
ja|言語を{language}に変更しますか？
ko|언어를 {language}(으)로 변경할까요?
lt|Pakeisti kalbą į {language}?
ms|Tukar bahasa kepada {language}?
nb|Bytte språk til {language}?
nl|Taal wijzigen naar {language}?
pl|Zmienić język na {language}?
pt-BR|Mudar o idioma para {language}?
pt-PT|Mudar o idioma para {language}?
ro|Schimbi limba în {language}?
ru|Сменить язык на {language}?
sk|Zmeniť jazyk na {language}?
sl|Spremeniti jezik v {language}?
sr|Променити језик на {language}?
sv|Byta språk till {language}?
th|เปลี่ยนภาษาเป็น {language} ใช่ไหม
tr|Dil {language} olarak değiştirilsin mi?
uk|Змінити мову на {language}?
ur|زبان بدل کر {language} کر دیں؟
vi|Đổi ngôn ngữ sang {language}?
zh-Hans|要将语言改为{language}吗？
zh-Hant|要將語言改為{language}嗎？
"""

rows = dict(r.split("|") for r in T.strip().split("\n"))
locales = os.path.join(ROOT, "public", "locales")
codes = [f[:-5] for f in sorted(os.listdir(locales)) if f.endswith(".json")]
missing = [c for c in codes if c not in rows]
assert not missing, ("no translation for", missing)
for code in codes:
    p = os.path.join(locales, f"{code}.json")
    d = json.load(open(p, encoding="utf8"))
    d[KEY] = rows[code]
    open(p, "w", encoding="utf8", newline="").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
print("language confirmation string added to", len(codes), "locales")
