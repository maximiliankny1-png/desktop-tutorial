# v1.9.2 UI strings (public Plus page, Lichess import) for all 40 translations, builder-written.
# Run: python scripts/i18n/v192.py
import json, os

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
K = ["Coming soon", "From Lichess", "Refunds and withdrawal", "Use my account ({name})"]
T = """
ar|قريبًا|من Lichess|الاسترداد وحق الانسحاب|استخدم حسابي ({name})
bg|Очаквайте скоро|От Lichess|Възстановяване на суми и отказ|Използвай моя акаунт ({name})
bn|শীঘ্রই আসছে|Lichess থেকে|অর্থফেরত ও প্রত্যাহার|আমার অ্যাকাউন্ট ব্যবহার করুন ({name})
cs|Již brzy|Z Lichess|Vrácení peněz a odstoupení|Použít můj účet ({name})
da|Kommer snart|Fra Lichess|Refusion og fortrydelse|Brug min konto ({name})
de|Demnächst|Von Lichess|Rückerstattung und Widerruf|Mein Konto verwenden ({name})
el|Έρχεται σύντομα|Από το Lichess|Επιστροφές χρημάτων και υπαναχώρηση|Χρήση του λογαριασμού μου ({name})
es|Próximamente|Desde Lichess|Reembolsos y desistimiento|Usar mi cuenta ({name})
et|Varsti tulekul|Lichessist|Tagasimaksed ja taganemine|Kasuta minu kontot ({name})
fa|به‌زودی|از Lichess|بازپرداخت و انصراف|استفاده از حساب من ({name})
fi|Tulossa pian|Lichessistä|Hyvitykset ja peruuttamisoikeus|Käytä omaa tiliäni ({name})
fr|Bientôt disponible|Depuis Lichess|Remboursements et rétractation|Utiliser mon compte ({name})
he|בקרוב|מ-Lichess|החזרים וביטול עסקה|להשתמש בחשבון שלי ({name})
hi|जल्द आ रहा है|Lichess से|धनवापसी और वापसी का अधिकार|मेरा खाता इस्तेमाल करें ({name})
hr|Uskoro|S Lichessa|Povrat novca i odustajanje|Koristi moj račun ({name})
hu|Hamarosan|Lichessről|Visszatérítés és elállás|A saját fiókom használata ({name})
id|Segera hadir|Dari Lichess|Pengembalian dana dan pembatalan|Pakai akun saya ({name})
it|Prossimamente|Da Lichess|Rimborsi e recesso|Usa il mio account ({name})
ja|近日公開|Lichessから|返金と撤回|自分のアカウントを使う（{name}）
ko|출시 예정|Lichess에서 가져오기|환불 및 청약 철회|내 계정 사용 ({name})
lt|Netrukus|Iš Lichess|Pinigų grąžinimas ir sutarties atsisakymas|Naudoti mano paskyrą ({name})
lv|Drīzumā|No Lichess|Naudas atmaksa un atteikuma tiesības|Izmantot manu kontu ({name})
ms|Akan datang|Daripada Lichess|Bayaran balik dan penarikan diri|Guna akaun saya ({name})
nl|Binnenkort|Van Lichess|Terugbetalingen en herroeping|Mijn account gebruiken ({name})
nb|Kommer snart|Fra Lichess|Refusjon og angrerett|Bruk kontoen min ({name})
pl|Wkrótce|Z Lichess|Zwroty i odstąpienie od umowy|Użyj mojego konta ({name})
pt-BR|Em breve|Do Lichess|Reembolsos e arrependimento|Usar minha conta ({name})
pt-PT|Em breve|Do Lichess|Reembolsos e livre resolução|Usar a minha conta ({name})
ro|În curând|De pe Lichess|Rambursări și retragere|Folosește contul meu ({name})
ru|Скоро|Из Lichess|Возврат денег и отказ от покупки|Использовать мой аккаунт ({name})
sk|Už čoskoro|Z Lichess|Vrátenie peňazí a odstúpenie|Použiť môj účet ({name})
sl|Kmalu|Z Lichessa|Vračila in odstop od nakupa|Uporabi moj račun ({name})
sr|Ускоро|Са Lichess-а|Повраћај новца и одустанак|Користи мој налог ({name})
sv|Kommer snart|Från Lichess|Återbetalningar och ångerrätt|Använd mitt konto ({name})
sw|Inakuja hivi karibuni|Kutoka Lichess|Marejesho ya pesa na kujiondoa|Tumia akaunti yangu ({name})
th|เร็ว ๆ นี้|จาก Lichess|การคืนเงินและการยกเลิก|ใช้บัญชีของฉัน ({name})
tr|Çok yakında|Lichess'ten|İade ve cayma hakkı|Hesabımı kullan ({name})
uk|Незабаром|З Lichess|Повернення коштів і відмова від покупки|Використати мій акаунт ({name})
ur|جلد آ رہا ہے|Lichess سے|رقم کی واپسی اور دستبرداری|میرا اکاؤنٹ استعمال کریں ({name})
vi|Sắp ra mắt|Từ Lichess|Hoàn tiền và rút lại giao dịch|Dùng tài khoản của tôi ({name})
zh-Hans|即将推出|从 Lichess 导入|退款与撤销权|使用我的账户（{name}）
zh-Hant|即將推出|從 Lichess 匯入|退款與撤銷權|使用我的帳戶（{name}）
"""

rows = dict((r.split("|")[0], r.split("|")[1:]) for r in T.strip().split("\n"))
locales = os.path.join(ROOT, "public", "locales")
codes = [f[:-5] for f in sorted(os.listdir(locales)) if f.endswith(".json")]
missing = [c for c in codes if c not in rows]
assert not missing, ("no translation for", missing)
for code in codes:
    p = os.path.join(locales, f"{code}.json")
    d = json.load(open(p, encoding="utf8"))
    d.update(zip(K, rows[code]))
    open(p, "w", encoding="utf8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
print("v1.9.2 locales updated:", len(codes))
