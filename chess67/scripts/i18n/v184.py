# v1.8.4 UI strings (skill question, sign-out toast) for all 40 translations, builder-written.
# "Intermediate" and "Expert" already exist. Run: python scripts/i18n/v184.py
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
K = [
    "How well do you play chess?",
    "Complete beginner",
    "Decent chesser",
    "Knows the game",
    "Advanced",
    "Sev starts at your level. You can change it later in Settings.",
    "Signed out. Your progress is saved in your account.",
]
OLD = ["Signed out. Your progress stays on this device."]
T = {
    "ar": ["ما مستواك في الشطرنج؟", "مبتدئ تمامًا", "لاعب لا بأس به", "يعرف اللعبة", "متقدم", "يبدأ Sev بمستواك. يمكنك تغييره لاحقًا من الإعدادات.", "تم تسجيل الخروج. تقدّمك محفوظ في حسابك."],
    "bg": ["Колко добре играеш шах?", "Пълен начинаещ", "Прилично играя", "Знам играта", "Напреднал", "Sev започва на твоето ниво. Можеш да го смениш по-късно в Настройки.", "Излезе от профила. Напредъкът ти е запазен в акаунта."],
    "bn": ["আপনি কতটা ভালো দাবা খেলেন?", "একদম নতুন", "মোটামুটি খেলি", "খেলাটা জানি", "উন্নত", "Sev আপনার স্তর থেকে শুরু করবে। পরে সেটিংসে এটি বদলাতে পারবেন।", "সাইন আউট হয়েছে। আপনার অগ্রগতি অ্যাকাউন্টে সংরক্ষিত আছে।"],
    "cs": ["Jak dobře hraješ šachy?", "Úplný začátečník", "Slušný hráč", "Znám hru", "Pokročilý", "Sev začne na tvé úrovni. Později ji můžeš změnit v Nastavení.", "Odhlášeno. Tvůj postup je uložený v účtu."],
    "da": ["Hvor godt spiller du skak?", "Helt nybegynder", "Ganske habil", "Kender spillet", "Øvet", "Sev starter på dit niveau. Du kan ændre det senere i Indstillinger.", "Logget ud. Dine fremskridt er gemt på din konto."],
    "de": ["Wie gut spielst du Schach?", "Totaler Anfänger", "Ganz passabel", "Kenne das Spiel", "Fortgeschritten", "Sev startet auf deinem Niveau. Du kannst es später in den Einstellungen ändern.", "Abgemeldet. Dein Fortschritt ist in deinem Konto gespeichert."],
    "el": ["Πόσο καλά παίζεις σκάκι;", "Εντελώς αρχάριος", "Αξιοπρεπής παίκτης", "Ξέρω το παιχνίδι", "Προχωρημένος", "Ο Sev ξεκινά στο επίπεδό σου. Μπορείς να το αλλάξεις αργότερα στις Ρυθμίσεις.", "Αποσυνδέθηκες. Η πρόοδός σου είναι αποθηκευμένη στον λογαριασμό σου."],
    "es": ["¿Qué tal juegas al ajedrez?", "Principiante total", "Me defiendo", "Conozco el juego", "Avanzado", "Sev empieza a tu nivel. Puedes cambiarlo más tarde en Ajustes.", "Sesión cerrada. Tu progreso está guardado en tu cuenta."],
    "et": ["Kui hästi sa malet mängid?", "Täiesti algaja", "Täitsa kobe", "Tean mängu", "Edasijõudnu", "Sev alustab sinu tasemel. Saad seda hiljem seadetes muuta.", "Välja logitud. Sinu edenemine on kontol salvestatud."],
    "fa": ["چقدر خوب شطرنج بازی می‌کنید؟", "کاملاً مبتدی", "بد نیستم", "بازی را بلدم", "پیشرفته", "Sev از سطح شما شروع می‌کند. بعداً می‌توانید آن را در تنظیمات تغییر دهید.", "از حساب خارج شدید. پیشرفت شما در حسابتان ذخیره شده است."],
    "fi": ["Kuinka hyvin pelaat shakkia?", "Täysi aloittelija", "Ihan kelpo pelaaja", "Tunnen pelin", "Edistynyt", "Sev aloittaa sinun tasoltasi. Voit muuttaa sitä myöhemmin asetuksissa.", "Kirjauduit ulos. Edistymisesi on tallessa tililläsi."],
    "fr": ["Quel est ton niveau aux échecs ?", "Grand débutant", "Je me débrouille", "Je connais le jeu", "Avancé", "Sev commence à ton niveau. Tu peux le changer plus tard dans les Réglages.", "Déconnecté. Ta progression est enregistrée dans ton compte."],
    "he": ["כמה טוב אתה משחק שחמט?", "מתחיל לגמרי", "שחקן סביר", "מכיר את המשחק", "מתקדם", "Sev מתחיל ברמה שלך. אפשר לשנות אותה אחר כך בהגדרות.", "התנתקת. ההתקדמות שלך שמורה בחשבון."],
    "hi": ["आप शतरंज कितना अच्छा खेलते हैं?", "बिल्कुल नए", "ठीक-ठाक खेलते हैं", "खेल जानते हैं", "उन्नत", "Sev आपके स्तर से शुरू करेगा। आप इसे बाद में सेटिंग्स में बदल सकते हैं।", "साइन आउट हो गया। आपकी प्रगति आपके खाते में सहेजी गई है।"],
    "hr": ["Koliko dobro igraš šah?", "Potpuni početnik", "Pristojan igrač", "Znam igru", "Napredan", "Sev počinje na tvojoj razini. Kasnije je možeš promijeniti u Postavkama.", "Odjavljen si. Tvoj napredak spremljen je na računu."],
    "hu": ["Mennyire jól sakkozol?", "Teljesen kezdő", "Egész jó", "Ismerem a játékot", "Haladó", "Sev a te szinteden kezd. Később a Beállításokban módosíthatod.", "Kijelentkeztél. Az előrehaladásod a fiókodban van mentve."],
    "id": ["Seberapa jago kamu main catur?", "Pemula total", "Lumayan", "Paham permainannya", "Mahir", "Sev mulai di levelmu. Kamu bisa mengubahnya nanti di Pengaturan.", "Sudah keluar. Progresmu tersimpan di akunmu."],
    "it": ["Quanto sei bravo a scacchi?", "Principiante assoluto", "Me la cavo", "Conosco il gioco", "Avanzato", "Sev parte dal tuo livello. Puoi cambiarlo più tardi nelle Impostazioni.", "Disconnesso. I tuoi progressi sono salvati nel tuo account."],
    "ja": ["チェスの腕前は？", "まったくの初心者", "そこそこ指せる", "ルールはわかる", "上級者", "Sev はあなたのレベルから始めます。あとで設定から変更できます。", "サインアウトしました。進捗はアカウントに保存されています。"],
    "ko": ["체스 실력이 어느 정도인가요?", "완전 초보", "제법 둠", "게임을 앎", "고급", "Sev가 당신의 수준에서 시작해요. 나중에 설정에서 바꿀 수 있어요.", "로그아웃했어요. 진행 상황은 계정에 저장되어 있어요."],
    "lt": ["Kaip gerai žaidi šachmatais?", "Visiškas pradedantysis", "Neblogai žaidžiu", "Žinau žaidimą", "Pažengęs", "Sev pradės nuo tavo lygio. Vėliau gali jį pakeisti nustatymuose.", "Atsijungta. Tavo pažanga išsaugota paskyroje."],
    "ms": ["Sejauh mana kamu pandai bermain catur?", "Pemula sepenuhnya", "Boleh tahan", "Tahu permainannya", "Mahir", "Sev bermula pada tahap kamu. Kamu boleh menukarnya kemudian dalam Tetapan.", "Telah log keluar. Kemajuan kamu disimpan dalam akaun kamu."],
    "nb": ["Hvor godt spiller du sjakk?", "Helt nybegynner", "Ganske grei", "Kan spillet", "Viderekommen", "Sev starter på ditt nivå. Du kan endre det senere i Innstillinger.", "Logget ut. Fremgangen din er lagret på kontoen din."],
    "nl": ["Hoe goed speel je schaak?", "Echte beginner", "Aardige speler", "Ken het spel", "Gevorderd", "Sev begint op jouw niveau. Je kunt het later wijzigen in Instellingen.", "Uitgelogd. Je voortgang staat opgeslagen in je account."],
    "pl": ["Jak dobrze grasz w szachy?", "Zupełny początkujący", "Całkiem nieźle", "Znam grę", "Zaawansowany", "Sev zaczyna na twoim poziomie. Możesz go później zmienić w Ustawieniach.", "Wylogowano. Twoje postępy są zapisane na koncie."],
    "pt-BR": ["Quão bem você joga xadrez?", "Iniciante total", "Jogo razoavelmente", "Conheço o jogo", "Avançado", "O Sev começa no seu nível. Você pode mudar depois em Configurações.", "Você saiu. Seu progresso está salvo na sua conta."],
    "pt-PT": ["Quão bem jogas xadrez?", "Principiante total", "Jogo razoavelmente", "Conheço o jogo", "Avançado", "O Sev começa no teu nível. Podes mudá-lo mais tarde nas Definições.", "Sessão terminada. O teu progresso está guardado na tua conta."],
    "ro": ["Cât de bine joci șah?", "Începător total", "Mă descurc", "Cunosc jocul", "Avansat", "Sev începe la nivelul tău. Îl poți schimba mai târziu din Setări.", "Te-ai deconectat. Progresul tău e salvat în cont."],
    "ru": ["Насколько хорошо ты играешь в шахматы?", "Полный новичок", "Играю неплохо", "Знаю игру", "Продвинутый", "Sev начнёт с твоего уровня. Позже его можно изменить в настройках.", "Ты вышел из аккаунта. Твой прогресс сохранён в аккаунте."],
    "sk": ["Ako dobre hráš šach?", "Úplný začiatočník", "Slušný hráč", "Poznám hru", "Pokročilý", "Sev začne na tvojej úrovni. Neskôr ju môžeš zmeniť v Nastaveniach.", "Odhlásené. Tvoj postup je uložený v účte."],
    "sl": ["Kako dobro igraš šah?", "Popoln začetnik", "Spodoben igralec", "Poznam igro", "Napreden", "Sev začne na tvoji ravni. Pozneje jo lahko spremeniš v Nastavitvah.", "Odjavljen si. Tvoj napredek je shranjen v računu."],
    "sr": ["Koliko dobro igraš šah?", "Potpuni početnik", "Pristojan igrač", "Znam igru", "Napredan", "Sev počinje na tvom nivou. Kasnije možeš da ga promeniš u Podešavanjima.", "Odjavljen si. Tvoj napredak je sačuvan na nalogu."],
    "sv": ["Hur bra spelar du schack?", "Helt nybörjare", "Helt okej", "Kan spelet", "Avancerad", "Sev börjar på din nivå. Du kan ändra det senare i Inställningar.", "Utloggad. Dina framsteg är sparade på ditt konto."],
    "th": ["คุณเล่นหมากรุกเก่งแค่ไหน?", "มือใหม่สุด ๆ", "พอเล่นได้", "รู้จักเกมดี", "ขั้นสูง", "Sev จะเริ่มที่ระดับของคุณ เปลี่ยนได้ภายหลังในการตั้งค่า", "ออกจากระบบแล้ว ความคืบหน้าของคุณบันทึกไว้ในบัญชี"],
    "tr": ["Satrancı ne kadar iyi oynuyorsun?", "Tamamen yeni başlayan", "Fena değilim", "Oyunu biliyorum", "İleri seviye", "Sev senin seviyende başlar. Daha sonra Ayarlar'dan değiştirebilirsin.", "Çıkış yapıldı. İlerlemen hesabında kayıtlı."],
    "uk": ["Наскільки добре ти граєш у шахи?", "Повний новачок", "Граю непогано", "Знаю гру", "Просунутий", "Sev почне з твого рівня. Пізніше його можна змінити в налаштуваннях.", "Ти вийшов з акаунта. Твій прогрес збережено в акаунті."],
    "ur": ["آپ شطرنج کتنی اچھی کھیلتے ہیں؟", "بالکل نئے", "ٹھیک ٹھاک کھیلتے ہیں", "کھیل جانتے ہیں", "ماہر", "Sev آپ کی سطح سے شروع کرے گا۔ آپ اسے بعد میں ترتیبات میں بدل سکتے ہیں۔", "سائن آؤٹ ہو گیا۔ آپ کی پیش رفت آپ کے اکاؤنٹ میں محفوظ ہے۔"],
    "vi": ["Bạn chơi cờ vua giỏi đến đâu?", "Hoàn toàn mới", "Chơi tạm được", "Hiểu cách chơi", "Nâng cao", "Sev bắt đầu ở trình độ của bạn. Bạn có thể đổi sau trong Cài đặt.", "Đã đăng xuất. Tiến độ của bạn được lưu trong tài khoản."],
    "zh-Hans": ["你的国际象棋水平如何？", "完全新手", "还算可以", "懂得下棋", "高级", "Sev 会从你的水平开始。之后可以在设置中更改。", "已退出登录。你的进度已保存在账号中。"],
    "zh-Hant": ["你的西洋棋水準如何？", "完全新手", "還算可以", "懂得下棋", "進階", "Sev 會從你的水準開始。之後可以在設定中更改。", "已登出。你的進度已儲存在帳號中。"],
}
done = 0
for code, vals in sorted(T.items()):
    assert len(vals) == len(K), code
    p = os.path.join(ROOT, "public", "locales", f"{code}.json")
    d = json.load(open(p, encoding="utf8"))
    for k, v in zip(K, vals):
        d[k] = v
    for k in OLD:
        d.pop(k, None)
    open(p, "w", encoding="utf8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    done += 1
print("v1.8.4 locales updated:", done)
