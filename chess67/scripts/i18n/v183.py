# v1.8.3 UI strings (Friends tab as a guest, profile load error) for all 40 translations, builder-written.
# "[Friends]" is the existing "Friends" translation inside the marker brackets. Run: python scripts/i18n/v183.py
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
K = [
    "Add friends, see who's online and send challenges. You need a free account for this.",
    "Couldn't load your profile",
]
T = {
    "ar": ["أضف أصدقاء، وشاهد من متصل الآن، وأرسل التحديات. تحتاج إلى حساب مجاني لذلك.", "تعذّر تحميل ملفك الشخصي"],
    "bg": ["Добавяй приятели, виж кой е на линия и изпращай покани за игра. За това ти трябва безплатен акаунт.", "Профилът ти не можа да се зареди"],
    "bn": ["বন্ধু যোগ করুন, কে অনলাইনে আছে দেখুন এবং চ্যালেঞ্জ পাঠান। এর জন্য একটি বিনামূল্যের অ্যাকাউন্ট লাগবে।", "আপনার প্রোফাইল লোড করা যায়নি"],
    "cs": ["Přidávej přátele, sleduj, kdo je online, a posílej výzvy. Potřebuješ k tomu bezplatný účet.", "Profil se nepodařilo načíst"],
    "da": ["Tilføj venner, se hvem der er online, og send udfordringer. Det kræver en gratis konto.", "Din profil kunne ikke indlæses"],
    "de": ["Füge Freunde hinzu, sieh, wer online ist, und schick Herausforderungen. Dafür brauchst du ein kostenloses Konto.", "Dein Profil konnte nicht geladen werden"],
    "el": ["Πρόσθεσε φίλους, δες ποιος είναι online και στείλε προκλήσεις. Χρειάζεσαι δωρεάν λογαριασμό γι' αυτό.", "Δεν ήταν δυνατή η φόρτωση του προφίλ σου"],
    "es": ["Añade amigos, mira quién está en línea y envía desafíos. Para esto necesitas una cuenta gratuita.", "No se pudo cargar tu perfil"],
    "et": ["Lisa sõpru, vaata, kes on võrgus, ja saada väljakutseid. Selleks on vaja tasuta kontot.", "Sinu profiili ei õnnestunud laadida"],
    "fa": ["دوست اضافه کنید، ببینید چه کسی آنلاین است و دعوت به بازی بفرستید. برای این کار به یک حساب رایگان نیاز دارید.", "نمایه شما بارگیری نشد"],
    "fi": ["Lisää ystäviä, katso kuka on paikalla ja lähetä haasteita. Tähän tarvitset ilmaisen tilin.", "Profiilia ei voitu ladata"],
    "fr": ["Ajoute des amis, vois qui est en ligne et envoie des défis. Il te faut un compte gratuit pour cela.", "Impossible de charger ton profil"],
    "he": ["הוסיפו חברים, ראו מי מחובר ושלחו אתגרים. לשם כך צריך חשבון חינמי.", "לא ניתן לטעון את הפרופיל שלך"],
    "hi": ["दोस्त जोड़ें, देखें कौन ऑनलाइन है और चुनौतियाँ भेजें। इसके लिए आपको एक मुफ़्त खाता चाहिए।", "आपकी प्रोफ़ाइल लोड नहीं हो सकी"],
    "hr": ["Dodaj prijatelje, vidi tko je online i šalji izazove. Za to ti treba besplatan račun.", "Profil se nije mogao učitati"],
    "hu": ["Adj hozzá barátokat, nézd meg, ki van online, és küldj kihívásokat. Ehhez ingyenes fiók kell.", "Nem sikerült betölteni a profilodat"],
    "id": ["Tambahkan teman, lihat siapa yang sedang online, dan kirim tantangan. Kamu perlu akun gratis untuk ini.", "Profilmu tidak dapat dimuat"],
    "it": ["Aggiungi amici, vedi chi è online e invia sfide. Per questo ti serve un account gratuito.", "Impossibile caricare il tuo profilo"],
    "ja": ["フレンドを追加し、オンライン中の人を確認して、対局を申し込めます。無料のアカウントが必要です。", "プロフィールを読み込めませんでした"],
    "ko": ["친구를 추가하고, 누가 온라인인지 보고, 대국을 신청하세요. 무료 계정이 필요합니다.", "프로필을 불러오지 못했습니다"],
    "lt": ["Pridėk draugų, matyk, kas prisijungęs, ir siųsk iššūkius. Tam reikia nemokamos paskyros.", "Nepavyko įkelti tavo profilio"],
    "ms": ["Tambah rakan, lihat siapa dalam talian dan hantar cabaran. Anda perlukan akaun percuma untuk ini.", "Profil anda tidak dapat dimuatkan"],
    "nb": ["Legg til venner, se hvem som er pålogget, og send utfordringer. Du trenger en gratis konto for dette.", "Profilen din kunne ikke lastes inn"],
    "nl": ["Voeg vrienden toe, zie wie er online is en stuur uitdagingen. Hiervoor heb je een gratis account nodig.", "Je profiel kon niet worden geladen"],
    "pl": ["Dodawaj znajomych, sprawdzaj, kto jest online, i wysyłaj wyzwania. Potrzebujesz do tego darmowego konta.", "Nie udało się wczytać profilu"],
    "pt-BR": ["Adicione amigos, veja quem está online e envie desafios. Para isso você precisa de uma conta gratuita.", "Não foi possível carregar seu perfil"],
    "pt-PT": ["Adiciona amigos, vê quem está online e envia desafios. Para isso precisas de uma conta gratuita.", "Não foi possível carregar o teu perfil"],
    "ro": ["Adaugă prieteni, vezi cine e online și trimite provocări. Ai nevoie de un cont gratuit pentru asta.", "Profilul tău nu a putut fi încărcat"],
    "ru": ["Добавляйте друзей, смотрите, кто в сети, и отправляйте вызовы. Для этого нужен бесплатный аккаунт.", "Не удалось загрузить профиль"],
    "sk": ["Pridávaj priateľov, pozri, kto je online, a posielaj výzvy. Potrebuješ na to bezplatný účet.", "Profil sa nepodarilo načítať"],
    "sl": ["Dodaj prijatelje, poglej, kdo je na spletu, in pošiljaj izzive. Za to potrebuješ brezplačen račun.", "Profila ni bilo mogoče naložiti"],
    "sr": ["Dodaj prijatelje, vidi ko je na mreži i šalji izazove. Za ovo ti je potreban besplatan nalog.", "Profil nije mogao da se učita"],
    "sv": ["Lägg till vänner, se vem som är online och skicka utmaningar. Du behöver ett gratiskonto för det.", "Din profil kunde inte läsas in"],
    "th": ["เพิ่มเพื่อน ดูว่าใครออนไลน์อยู่ และส่งคำท้า คุณต้องมีบัญชีฟรีสำหรับสิ่งนี้", "โหลดโปรไฟล์ของคุณไม่ได้"],
    "tr": ["Arkadaş ekle, kimin çevrimiçi olduğunu gör ve meydan okuma gönder. Bunun için ücretsiz bir hesap gerekir.", "Profilin yüklenemedi"],
    "uk": ["Додавайте друзів, дивіться, хто в мережі, і надсилайте виклики. Для цього потрібен безкоштовний обліковий запис.", "Не вдалося завантажити профіль"],
    "ur": ["دوست شامل کریں، دیکھیں کون آن لائن ہے اور چیلنج بھیجیں۔ اس کے لیے آپ کو ایک مفت اکاؤنٹ چاہیے۔", "آپ کی پروفائل لوڈ نہیں ہو سکی"],
    "vi": ["Thêm bạn bè, xem ai đang trực tuyến và gửi lời thách đấu. Bạn cần một tài khoản miễn phí cho việc này.", "Không thể tải hồ sơ của bạn"],
    "zh-Hans": ["添加好友、查看谁在线并发起挑战。这需要一个免费账号。", "无法加载你的个人资料"],
    "zh-Hant": ["新增好友、查看誰在線上並發起挑戰。這需要一個免費帳號。", "無法載入你的個人檔案"],
}
done = 0
for code, vals in sorted(T.items()):
    assert len(vals) == len(K), code
    p = os.path.join(ROOT, "public", "locales", f"{code}.json")
    d = json.load(open(p, encoding="utf8"))
    for k, v in zip(K, vals):
        d[k] = v
    d["[Friends]"] = "[" + d["Friends"] + "]"
    open(p, "w", encoding="utf8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    done += 1
print("v1.8.3 locales updated:", done)
