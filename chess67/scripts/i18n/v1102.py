# v1.10.2 update popup: new UI strings for all 40 translations.
# Run: python scripts/i18n/v1102.py
import json, os

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
KEYS = ['Update', 'Reload', 'Updating…', 'Update failed', 'Download from the website', 'Android asks you to allow installs from Chess 67 once. Turn it on, then come back.']
T = """
ar|تحديث|إعادة تحميل|جارٍ التحديث…|فشل التحديث|التنزيل من الموقع|يطلب أندرويد السماح بالتثبيت من Chess 67 مرة واحدة. فعّل الخيار ثم عُد.
bg|Актуализирай|Презареди|Актуализиране…|Актуализацията не успя|Изтегли от сайта|Android иска веднъж да разрешите инсталиране от Chess 67. Включете го и се върнете.
bn|আপডেট করুন|আবার লোড করুন|আপডেট হচ্ছে…|আপডেট ব্যর্থ হয়েছে|ওয়েবসাইট থেকে ডাউনলোড করুন|Android একবার Chess 67 থেকে ইনস্টল করার অনুমতি চায়। এটি চালু করে ফিরে আসুন।
cs|Aktualizovat|Načíst znovu|Aktualizace…|Aktualizace se nezdařila|Stáhnout z webu|Android chce jednou povolit instalaci z Chess 67. Zapněte to a vraťte se.
da|Opdater|Genindlæs|Opdaterer…|Opdateringen mislykkedes|Hent fra hjemmesiden|Android beder dig én gang om at tillade installation fra Chess 67. Slå det til, og kom tilbage.
de|Aktualisieren|Neu laden|Wird aktualisiert…|Aktualisierung fehlgeschlagen|Von der Website herunterladen|Android fragt einmal, ob Installationen von Chess 67 erlaubt sind. Schalte es ein und komm zurück.
el|Ενημέρωση|Επαναφόρτωση|Γίνεται ενημέρωση…|Η ενημέρωση απέτυχε|Λήψη από τον ιστότοπο|Το Android ζητά μία φορά να επιτρέψετε εγκαταστάσεις από το Chess 67. Ενεργοποιήστε το και επιστρέψτε.
es|Actualizar|Recargar|Actualizando…|Error al actualizar|Descargar desde la web|Android pide permitir una vez las instalaciones desde Chess 67. Actívalo y vuelve.
et|Uuenda|Laadi uuesti|Uuendamine…|Uuendamine nurjus|Laadi veebilehelt alla|Android küsib ühe korra luba Chess 67 kaudu installimiseks. Lülita see sisse ja tule tagasi.
fa|به‌روزرسانی|بارگذاری دوباره|در حال به‌روزرسانی…|به‌روزرسانی ناموفق بود|دانلود از وب‌سایت|اندروید یک بار می‌پرسد که نصب از Chess 67 مجاز باشد. آن را روشن کنید و برگردید.
fi|Päivitä|Lataa uudelleen|Päivitetään…|Päivitys epäonnistui|Lataa verkkosivulta|Android pyytää kerran luvan asentaa Chess 67:n kautta. Ota se käyttöön ja palaa.
fr|Mettre à jour|Recharger|Mise à jour…|Échec de la mise à jour|Télécharger depuis le site|Android demande une fois d’autoriser les installations depuis Chess 67. Activez l’option, puis revenez.
he|עדכון|טעינה מחדש|מעדכן…|העדכון נכשל|הורדה מהאתר|Android מבקש פעם אחת לאשר התקנות מ-Chess 67. הפעילו את האפשרות וחזרו.
hi|अपडेट करें|फिर से लोड करें|अपडेट हो रहा है…|अपडेट विफल रहा|वेबसाइट से डाउनलोड करें|Android एक बार Chess 67 से इंस्टॉल करने की अनुमति माँगता है। इसे चालू करें और वापस आएँ।
hr|Ažuriraj|Ponovno učitaj|Ažuriranje…|Ažuriranje nije uspjelo|Preuzmi s web-stranice|Android jednom traži dopuštenje za instalaciju iz Chess 67. Uključite ga i vratite se.
hu|Frissítés|Újratöltés|Frissítés…|A frissítés sikertelen|Letöltés a weboldalról|Az Android egyszer engedélyt kér a Chess 67-ből való telepítéshez. Kapcsold be, majd térj vissza.
id|Perbarui|Muat ulang|Memperbarui…|Pembaruan gagal|Unduh dari situs web|Android meminta izin sekali untuk memasang dari Chess 67. Aktifkan, lalu kembali.
it|Aggiorna|Ricarica|Aggiornamento…|Aggiornamento non riuscito|Scarica dal sito web|Android chiede una volta di consentire le installazioni da Chess 67. Attivalo e torna qui.
ja|更新|再読み込み|更新中…|更新に失敗しました|ウェブサイトからダウンロード|Androidで一度、Chess 67からのインストールを許可する必要があります。オンにして戻ってください。
ko|업데이트|새로고침|업데이트 중…|업데이트 실패|웹사이트에서 다운로드|Android에서 Chess 67의 앱 설치를 한 번 허용해야 합니다. 켠 다음 돌아오세요.
lt|Atnaujinti|Įkelti iš naujo|Atnaujinama…|Atnaujinti nepavyko|Atsisiųsti iš svetainės|„Android“ vieną kartą prašo leisti diegti iš „Chess 67“. Įjunkite ir grįžkite.
ms|Kemas kini|Muat semula|Mengemas kini…|Kemas kini gagal|Muat turun dari laman web|Android meminta anda membenarkan pemasangan daripada Chess 67 sekali. Hidupkan, kemudian kembali.
nb|Oppdater|Last inn på nytt|Oppdaterer…|Oppdateringen mislyktes|Last ned fra nettstedet|Android ber deg én gang om å tillate installasjon fra Chess 67. Slå det på, og kom tilbake.
nl|Bijwerken|Opnieuw laden|Bijwerken…|Bijwerken mislukt|Downloaden van de website|Android vraagt één keer om installaties vanuit Chess 67 toe te staan. Zet het aan en kom terug.
pl|Aktualizuj|Odśwież|Aktualizowanie…|Aktualizacja nie powiodła się|Pobierz ze strony|Android jeden raz prosi o zgodę na instalowanie z Chess 67. Włącz ją i wróć.
pt-BR|Atualizar|Recarregar|Atualizando…|Falha na atualização|Baixar pelo site|O Android pede uma vez para permitir instalações pelo Chess 67. Ative e volte.
pt-PT|Atualizar|Recarregar|A atualizar…|A atualização falhou|Transferir do site|O Android pede uma vez para permitir instalações a partir do Chess 67. Ative e volte.
ro|Actualizează|Reîncarcă|Se actualizează…|Actualizarea a eșuat|Descarcă de pe site|Android îți cere o singură dată să permiți instalările din Chess 67. Activează și revino.
ru|Обновить|Перезагрузить|Обновление…|Не удалось обновить|Скачать с сайта|Android один раз просит разрешить установку из Chess 67. Включите и вернитесь.
sk|Aktualizovať|Načítať znova|Aktualizuje sa…|Aktualizácia zlyhala|Stiahnuť z webu|Android chce raz povoliť inštaláciu z Chess 67. Zapnite to a vráťte sa.
sl|Posodobi|Znova naloži|Posodabljanje…|Posodobitev ni uspela|Prenesi s spletne strani|Android enkrat zahteva dovoljenje za namestitve iz Chess 67. Vklopite ga in se vrnite.
sr|Ажурирај|Учитај поново|Ажурирање…|Ажурирање није успело|Преузми са сајта|Android једном тражи да дозволите инсталирање из Chess 67. Укључите и вратите се.
sv|Uppdatera|Läs in igen|Uppdaterar…|Uppdateringen misslyckades|Ladda ner från webbplatsen|Android ber dig en gång att tillåta installationer från Chess 67. Slå på det och kom tillbaka.
th|อัปเดต|โหลดใหม่|กำลังอัปเดต…|อัปเดตไม่สำเร็จ|ดาวน์โหลดจากเว็บไซต์|Android จะขอให้อนุญาตการติดตั้งจาก Chess 67 หนึ่งครั้ง เปิดใช้งานแล้วกลับมา
tr|Güncelle|Yeniden yükle|Güncelleniyor…|Güncelleme başarısız|Web sitesinden indir|Android bir kez Chess 67 üzerinden yüklemeye izin vermenizi ister. Açın ve geri dönün.
uk|Оновити|Перезавантажити|Оновлення…|Не вдалося оновити|Завантажити з сайту|Android один раз просить дозволити встановлення з Chess 67. Увімкніть і поверніться.
ur|اپ ڈیٹ کریں|دوبارہ لوڈ کریں|اپ ڈیٹ ہو رہا ہے…|اپ ڈیٹ ناکام ہو گئی|ویب سائٹ سے ڈاؤن لوڈ کریں|Android ایک بار Chess 67 سے انسٹال کرنے کی اجازت مانگتا ہے۔ اسے آن کریں اور واپس آئیں۔
vi|Cập nhật|Tải lại|Đang cập nhật…|Cập nhật thất bại|Tải xuống từ trang web|Android yêu cầu bạn cho phép cài đặt từ Chess 67 một lần. Hãy bật lên rồi quay lại.
zh-Hans|更新|重新加载|正在更新…|更新失败|从网站下载|Android 需要你允许一次“来自 Chess 67 的安装”。开启后返回即可。
zh-Hant|更新|重新載入|更新中…|更新失敗|從網站下載|Android 需要你允許一次「來自 Chess 67 的安裝」。開啟後返回即可。
"""
for line in T.strip().splitlines():
    code, *vals = line.split("|")
    path = os.path.join(ROOT, "public", "locales", code + ".json")
    if not os.path.exists(path):
        print("no locale", code)
        continue
    with open(path, encoding="utf-8") as f:
        d = json.load(f)
    raw = open(path, encoding="utf-8").read()
    d.update(zip(KEYS, vals))
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        indent = 1 if raw.startswith("{\n ") else None
        json.dump(d, f, ensure_ascii=False, indent=indent, separators=None if indent else (",", ":"))
        if raw.endswith("\n"):
            f.write("\n")
