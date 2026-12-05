# v1.7.2 profile strings (name + picture) for all 40 translations (builder-written). Run: python scripts/i18n/v172b.py
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
K = ["Change picture", "Profile", "Remove picture",
 "Shown on your player bar and at the top. Stays on this device (and in your data export).",
 "That picture couldn't be read. Try a JPG or PNG.", "Upload a picture", "Your name"]
T = {
"de": ["Bild ändern", "Profil", "Bild entfernen", "Erscheint auf deiner Spielerleiste und oben. Bleibt auf diesem Gerät (und in deinem Datenexport).", "Das Bild konnte nicht gelesen werden. Versuche JPG oder PNG.", "Bild hochladen", "Dein Name"],
"fr": ["Changer la photo", "Profil", "Retirer la photo", "Affichée sur ta barre de joueur et en haut. Reste sur cet appareil (et dans ton export de données).", "Impossible de lire cette image. Essaie un JPG ou un PNG.", "Ajouter une photo", "Ton nom"],
"es": ["Cambiar foto", "Perfil", "Quitar foto", "Se muestra en tu barra de jugador y arriba. Se queda en este dispositivo (y en tu exportación de datos).", "No se pudo leer esa imagen. Prueba con JPG o PNG.", "Subir una foto", "Tu nombre"],
"it": ["Cambia immagine", "Profilo", "Rimuovi immagine", "Mostrata sulla tua barra giocatore e in alto. Resta su questo dispositivo (e nell'esportazione dei dati).", "Impossibile leggere l'immagine. Prova un JPG o PNG.", "Carica un'immagine", "Il tuo nome"],
"pt-BR": ["Trocar foto", "Perfil", "Remover foto", "Aparece na sua barra de jogador e no topo. Fica neste dispositivo (e na exportação de dados).", "Não foi possível ler essa imagem. Tente JPG ou PNG.", "Enviar uma foto", "Seu nome"],
"pt-PT": ["Mudar foto", "Perfil", "Remover foto", "Aparece na tua barra de jogador e no topo. Fica neste dispositivo (e na exportação de dados).", "Não foi possível ler essa imagem. Experimenta JPG ou PNG.", "Carregar uma foto", "O teu nome"],
"nl": ["Foto wijzigen", "Profiel", "Foto verwijderen", "Zichtbaar op je spelersbalk en bovenaan. Blijft op dit apparaat (en in je data-export).", "Die afbeelding kon niet worden gelezen. Probeer JPG of PNG.", "Foto uploaden", "Je naam"],
"sv": ["Byt bild", "Profil", "Ta bort bild", "Visas på din spelarlist och högst upp. Stannar på den här enheten (och i din dataexport).", "Bilden kunde inte läsas. Prova JPG eller PNG.", "Ladda upp en bild", "Ditt namn"],
"da": ["Skift billede", "Profil", "Fjern billede", "Vises på din spillerbjælke og øverst. Bliver på denne enhed (og i din dataeksport).", "Billedet kunne ikke læses. Prøv JPG eller PNG.", "Upload et billede", "Dit navn"],
"nb": ["Bytt bilde", "Profil", "Fjern bilde", "Vises på spillerlinjen din og øverst. Blir på denne enheten (og i dataeksporten din).", "Bildet kunne ikke leses. Prøv JPG eller PNG.", "Last opp et bilde", "Navnet ditt"],
"fi": ["Vaihda kuva", "Profiili", "Poista kuva", "Näkyy pelaajapalkissasi ja ylhäällä. Pysyy tällä laitteella (ja tietojen viennissä).", "Kuvaa ei voitu lukea. Kokeile JPG- tai PNG-kuvaa.", "Lataa kuva", "Nimesi"],
"pl": ["Zmień zdjęcie", "Profil", "Usuń zdjęcie", "Widoczne na twoim pasku gracza i u góry. Zostaje na tym urządzeniu (i w eksporcie danych).", "Nie udało się odczytać obrazu. Spróbuj JPG lub PNG.", "Dodaj zdjęcie", "Twoje imię"],
"cs": ["Změnit obrázek", "Profil", "Odebrat obrázek", "Zobrazí se na tvém hráčském pruhu a nahoře. Zůstává v tomto zařízení (a v exportu dat).", "Obrázek se nepodařilo načíst. Zkus JPG nebo PNG.", "Nahrát obrázek", "Tvé jméno"],
"sk": ["Zmeniť obrázok", "Profil", "Odstrániť obrázok", "Zobrazí sa na tvojom hráčskom paneli a hore. Zostáva v tomto zariadení (a v exporte údajov).", "Obrázok sa nepodarilo načítať. Skús JPG alebo PNG.", "Nahrať obrázok", "Tvoje meno"],
"sl": ["Zamenjaj sliko", "Profil", "Odstrani sliko", "Prikazana na tvoji igralski vrstici in na vrhu. Ostane na tej napravi (in v izvozu podatkov).", "Slike ni bilo mogoče prebrati. Poskusi JPG ali PNG.", "Naloži sliko", "Tvoje ime"],
"hr": ["Promijeni sliku", "Profil", "Ukloni sliku", "Prikazuje se na tvojoj traci igrača i na vrhu. Ostaje na ovom uređaju (i u izvozu podataka).", "Slika se ne može pročitati. Pokušaj JPG ili PNG.", "Učitaj sliku", "Tvoje ime"],
"sr": ["Промени слику", "Профил", "Уклони слику", "Приказује се на твојој траци играча и на врху. Остаје на овом уређају (и у извозу података).", "Слика не може да се прочита. Пробај JPG или PNG.", "Отпреми слику", "Твоје име"],
"bg": ["Смени снимката", "Профил", "Премахни снимката", "Показва се на лентата ти и горе. Остава на това устройство (и в експорта на данните).", "Снимката не може да се прочете. Опитай JPG или PNG.", "Качи снимка", "Твоето име"],
"ru": ["Сменить фото", "Профиль", "Удалить фото", "Показывается на твоей панели игрока и вверху. Остаётся на этом устройстве (и в экспорте данных).", "Не удалось прочитать изображение. Попробуй JPG или PNG.", "Загрузить фото", "Твоё имя"],
"uk": ["Змінити фото", "Профіль", "Видалити фото", "Показується на твоїй панелі гравця й угорі. Залишається на цьому пристрої (і в експорті даних).", "Не вдалося прочитати зображення. Спробуй JPG або PNG.", "Завантажити фото", "Твоє ім'я"],
"el": ["Αλλαγή εικόνας", "Προφίλ", "Αφαίρεση εικόνας", "Εμφανίζεται στη μπάρα παίκτη σου και επάνω. Μένει σε αυτή τη συσκευή (και στην εξαγωγή δεδομένων).", "Δεν ήταν δυνατή η ανάγνωση της εικόνας. Δοκίμασε JPG ή PNG.", "Ανέβασε εικόνα", "Το όνομά σου"],
"ro": ["Schimbă poza", "Profil", "Elimină poza", "Apare pe bara ta de jucător și sus. Rămâne pe acest dispozitiv (și în exportul de date).", "Imaginea nu a putut fi citită. Încearcă JPG sau PNG.", "Încarcă o poză", "Numele tău"],
"hu": ["Kép cseréje", "Profil", "Kép eltávolítása", "A játékossávodon és felül jelenik meg. Ezen az eszközön marad (és az adatexportban).", "A képet nem sikerült beolvasni. Próbálj JPG-t vagy PNG-t.", "Kép feltöltése", "A neved"],
"et": ["Muuda pilti", "Profiil", "Eemalda pilt", "Näha sinu mängijaribal ja üleval. Jääb sellesse seadmesse (ja andmete eksporti).", "Pilti ei õnnestunud lugeda. Proovi JPG-d või PNG-d.", "Laadi pilt üles", "Sinu nimi"],
"lt": ["Keisti nuotrauką", "Profilis", "Pašalinti nuotrauką", "Rodoma tavo žaidėjo juostoje ir viršuje. Lieka šiame įrenginyje (ir duomenų eksporte).", "Nepavyko nuskaityti paveikslėlio. Bandyk JPG arba PNG.", "Įkelti nuotrauką", "Tavo vardas"],
"tr": ["Resmi değiştir", "Profil", "Resmi kaldır", "Oyuncu çubuğunda ve üstte görünür. Bu cihazda kalır (ve veri dışa aktarımında).", "Bu resim okunamadı. JPG veya PNG dene.", "Resim yükle", "Adın"],
"id": ["Ganti foto", "Profil", "Hapus foto", "Ditampilkan di bilah pemainmu dan di atas. Tetap di perangkat ini (dan di ekspor datamu).", "Gambar itu tidak bisa dibaca. Coba JPG atau PNG.", "Unggah foto", "Namamu"],
"ms": ["Tukar gambar", "Profil", "Buang gambar", "Dipaparkan pada bar pemain anda dan di atas. Kekal pada peranti ini (dan dalam eksport data anda).", "Gambar itu tidak dapat dibaca. Cuba JPG atau PNG.", "Muat naik gambar", "Nama anda"],
"vi": ["Đổi ảnh", "Hồ sơ", "Xóa ảnh", "Hiển thị trên thanh người chơi và ở trên cùng. Lưu trên thiết bị này (và trong bản xuất dữ liệu).", "Không đọc được ảnh đó. Hãy thử JPG hoặc PNG.", "Tải ảnh lên", "Tên của bạn"],
"th": ["เปลี่ยนรูป", "โปรไฟล์", "ลบรูป", "แสดงบนแถบผู้เล่นและด้านบน เก็บไว้ในอุปกรณ์นี้ (และในไฟล์ส่งออกข้อมูล)", "อ่านรูปนั้นไม่ได้ ลองใช้ JPG หรือ PNG", "อัปโหลดรูป", "ชื่อของคุณ"],
"ja": ["画像を変更", "プロフィール", "画像を削除", "プレイヤーバーと上部に表示されます。この端末 (とデータのエクスポート) にだけ保存されます。", "その画像を読み込めませんでした。JPG か PNG をお試しください。", "画像をアップロード", "あなたの名前"],
"ko": ["사진 변경", "프로필", "사진 삭제", "플레이어 바와 상단에 표시됩니다. 이 기기(와 데이터 내보내기)에만 저장됩니다.", "그 이미지를 읽을 수 없습니다. JPG나 PNG를 사용해 보세요.", "사진 올리기", "내 이름"],
"zh-Hans": ["更换头像", "个人资料", "移除头像", "显示在你的玩家栏和顶部。只保存在本设备上（以及数据导出中）。", "无法读取该图片。请试试 JPG 或 PNG。", "上传头像", "你的名字"],
"zh-Hant": ["更換頭像", "個人資料", "移除頭像", "顯示在你的玩家列和頂部。只儲存在本裝置上（以及資料匯出中）。", "無法讀取該圖片。請試試 JPG 或 PNG。", "上傳頭像", "你的名字"],
"ar": ["تغيير الصورة", "الملف الشخصي", "إزالة الصورة", "تظهر في شريط اللاعب وفي الأعلى. تبقى على هذا الجهاز (وفي تصدير بياناتك).", "تعذّرت قراءة الصورة. جرّب JPG أو PNG.", "رفع صورة", "اسمك"],
"he": ["החלף תמונה", "פרופיל", "הסר תמונה", "מוצגת בסרגל השחקן שלך ולמעלה. נשמרת במכשיר הזה (ובייצוא הנתונים).", "לא ניתן לקרוא את התמונה. נסה JPG או PNG.", "העלה תמונה", "השם שלך"],
"fa": ["تغییر تصویر", "نمایه", "حذف تصویر", "در نوار بازیکن و بالای صفحه نمایش داده می‌شود. روی همین دستگاه (و در خروجی داده‌ها) می‌ماند.", "این تصویر خوانده نشد. JPG یا PNG را امتحان کن.", "بارگذاری تصویر", "نام تو"],
"ur": ["تصویر بدلیں", "پروفائل", "تصویر ہٹائیں", "آپ کی پلیئر بار اور اوپر دکھائی دیتی ہے۔ اسی ڈیوائس پر رہتی ہے (اور ڈیٹا ایکسپورٹ میں)۔", "یہ تصویر پڑھی نہیں جا سکی۔ JPG یا PNG آزمائیں۔", "تصویر اپ لوڈ کریں", "آپ کا نام"],
"hi": ["तस्वीर बदलें", "प्रोफ़ाइल", "तस्वीर हटाएँ", "आपकी प्लेयर बार और ऊपर दिखती है। इसी डिवाइस पर रहती है (और डेटा एक्सपोर्ट में)।", "यह तस्वीर पढ़ी नहीं जा सकी। JPG या PNG आज़माएँ।", "तस्वीर अपलोड करें", "आपका नाम"],
"bn": ["ছবি বদলান", "প্রোফাইল", "ছবি সরান", "আপনার প্লেয়ার বার ও ওপরে দেখা যায়। এই ডিভাইসেই থাকে (এবং ডেটা এক্সপোর্টে)।", "ছবিটি পড়া গেল না। JPG বা PNG চেষ্টা করুন।", "ছবি আপলোড করুন", "আপনার নাম"],
}
for code, vals in T.items():
    assert len(vals) == len(K), (code, len(vals))
    p = os.path.join(ROOT, "public", "locales", f"{code}.json")
    d = json.load(open(p, encoding="utf8"))
    for k, v in zip(K, vals):
        d[k] = v
    open(p, "w", encoding="utf8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
print("locales updated:", len(T))
