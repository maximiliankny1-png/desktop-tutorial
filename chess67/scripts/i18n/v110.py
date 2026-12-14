# v1.10.0 UI strings (three felt sound sets, two changed sentences) for all 40 translations, builder-written.
# Run: python scripts/i18n/v110.py
# Columns: picker hint | sounds credit | felt on wood, desc | felt on cloth, desc | heavy felt, desc.
# {L} = the Freesound authors.
import json, os

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
K = [
    "Tap a sound to hear it. Real recordings (CC0): wood, felt, plastic and a quiet UI tick.",
    "Sounds: recordings from Freesound by Amatsuuu, JJTaynos, MattyCauldron, taure, IENBA and DesignDean (all CC0); Glass and Woodblock are synthesized by Chess 67.",
    "Felt on wood", "Soft, a touch brighter", "Felt on cloth", "Muffled, roll-up board", "Heavy felt", "Weighted pieces, deeper",
]
T = """
ar|اضغط على صوت لسماعه. تسجيلات حقيقية (CC0): خشب ولبّاد وبلاستيك ونقرة واجهة هادئة.|الأصوات: تسجيلات من Freesound بواسطة {L} (كلها CC0)؛ أما صوتا الزجاج والقالب الخشبي فمولّدان بواسطة Chess 67.|لبّاد على خشب|ناعم، أكثر سطوعًا قليلًا|لبّاد على قماش|مكتوم، رقعة قماشية ملفوفة|لبّاد ثقيل|قطع مثقّلة، صوت أعمق
bg|Докосни звук, за да го чуеш. Истински записи (CC0): дърво, филц, пластмаса и тихо щракване.|Звуци: записи от Freesound на {L} (всички CC0); Стъкло и Дървен блок са синтезирани от Chess 67.|Филц върху дърво|Меко, малко по-звънко|Филц върху плат|Приглушено, навиваща се дъска|Тежък филц|Утежнени фигури, по-плътно
bn|শুনতে কোনো শব্দে ট্যাপ করো। আসল রেকর্ডিং (CC0): কাঠ, ফেল্ট, প্লাস্টিক এবং একটি মৃদু ক্লিক।|শব্দ: Freesound থেকে {L}-এর রেকর্ডিং (সবই CC0); কাচ ও উডব্লক Chess 67-এর সংশ্লেষিত।|কাঠের ওপর ফেল্ট|নরম, সামান্য উজ্জ্বল|কাপড়ের ওপর ফেল্ট|চাপা, রোল-আপ বোর্ড|ভারী ফেল্ট|ওজনদার ঘুঁটি, গভীর শব্দ
cs|Klepnutím si zvuk přehraješ. Skutečné nahrávky (CC0): dřevo, plsť, plast a tiché cvaknutí.|Zvuky: nahrávky z Freesound od {L} (vše CC0); Sklo a Dřevěný blok vytvořil synteticky Chess 67.|Plsť na dřevě|Jemné, o něco jasnější|Plsť na plátně|Tlumené, rolovací šachovnice|Těžká plsť|Zatížené figury, hlubší
da|Tryk på en lyd for at høre den. Rigtige optagelser (CC0): træ, filt, plastik og et stille klik.|Lyde: optagelser fra Freesound af {L} (alle CC0); Glas og Træblok er syntetiseret af Chess 67.|Filt på træ|Blød, en anelse lysere|Filt på stof|Dæmpet, rullebræt|Tung filt|Vægtede brikker, dybere
de|Tippe auf einen Sound, um ihn zu hören. Echte Aufnahmen (CC0): Holz, Filz, Plastik und ein leises UI-Klicken.|Sounds: Aufnahmen von Freesound von {L} (alle CC0); Glas und Holzblock wurden von Chess 67 synthetisiert.|Filz auf Holz|Weich, etwas heller|Filz auf Stoff|Gedämpft, Rollbrett|Schwerer Filz|Beschwerte Figuren, tiefer
el|Πάτησε έναν ήχο για να τον ακούσεις. Πραγματικές ηχογραφήσεις (CC0): ξύλο, τσόχα, πλαστικό και ένα σιγανό κλικ.|Ήχοι: ηχογραφήσεις από το Freesound των {L} (όλες CC0)· τα Γυαλί και Ξύλινο μπλοκ συντέθηκαν από το Chess 67.|Τσόχα σε ξύλο|Απαλός, λίγο πιο λαμπερός|Τσόχα σε ύφασμα|Πνιχτός, τυλιγόμενη σκακιέρα|Βαριά τσόχα|Βαρίδια στα κομμάτια, πιο βαθύς
es|Toca un sonido para escucharlo. Grabaciones reales (CC0): madera, fieltro, plástico y un clic suave.|Sonidos: grabaciones de Freesound de {L} (todas CC0); Cristal y Bloque de madera están sintetizados por Chess 67.|Fieltro sobre madera|Suave, algo más brillante|Fieltro sobre tela|Apagado, tablero enrollable|Fieltro pesado|Piezas lastradas, más grave
et|Puuduta heli, et seda kuulata. Päris salvestised (CC0): puit, vilt, plast ja vaikne klõps.|Helid: Freesoundi salvestised autoritelt {L} (kõik CC0); Klaas ja Puuplokk on Chess 67 sünteesitud.|Vilt puidul|Pehme, veidi heledam|Vilt riidel|Summutatud, rullitav laud|Raske vilt|Raskustega malendid, madalam
fa|برای شنیدن هر صدا روی آن بزنید. ضبط‌های واقعی (CC0): چوب، نمد، پلاستیک و یک تیک آرام.|صداها: ضبط‌هایی از Freesound از {L} (همه CC0)؛ صدای شیشه و بلوک چوبی را Chess 67 ساخته است.|نمد روی چوب|نرم، کمی شفاف‌تر|نمد روی پارچه|خفه، صفحهٔ رول‌شونده|نمد سنگین|مهره‌های وزنه‌دار، بم‌تر
fi|Napauta ääntä kuullaksesi sen. Aidot äänitykset (CC0): puu, huopa, muovi ja hiljainen naksahdus.|Äänet: Freesound-äänityksiä tekijöiltä {L} (kaikki CC0); Lasi ja Puupalikka ovat Chess 67:n syntetisoimia.|Huopa puulla|Pehmeä, hieman kirkkaampi|Huopa kankaalla|Vaimea, rullattava lauta|Raskas huopa|Painotetut nappulat, matalampi
fr|Touchez un son pour l’écouter. Vrais enregistrements (CC0) : bois, feutre, plastique et un clic discret.|Sons : enregistrements Freesound de {L} (tous CC0) ; Verre et Bloc de bois sont synthétisés par Chess 67.|Feutre sur bois|Doux, un peu plus clair|Feutre sur toile|Étouffé, échiquier enroulable|Feutre lourd|Pièces lestées, plus grave
he|הקישו על צליל כדי לשמוע אותו. הקלטות אמיתיות (CC0): עץ, לבד, פלסטיק ונקישה שקטה.|צלילים: הקלטות מ-Freesound מאת {L} (הכול CC0); זכוכית ובלוק עץ נוצרו בסינתזה על ידי Chess 67.|לבד על עץ|רך, מעט בהיר יותר|לבד על בד|עמום, לוח מתגלגל|לבד כבד|כלים עם משקולת, עמוק יותר
hi|सुनने के लिए किसी ध्वनि पर टैप करें। असली रिकॉर्डिंग (CC0): लकड़ी, फ़ेल्ट, प्लास्टिक और एक हल्की क्लिक।|ध्वनियाँ: Freesound से {L} की रिकॉर्डिंग (सभी CC0); काँच और वुडब्लॉक Chess 67 ने संश्लेषित की हैं।|लकड़ी पर फ़ेल्ट|मुलायम, थोड़ी चटख|कपड़े पर फ़ेल्ट|दबी हुई, रोल-अप बोर्ड|भारी फ़ेल्ट|वज़नदार मोहरे, गहरी आवाज़
hr|Dodirni zvuk da ga čuješ. Prave snimke (CC0): drvo, filc, plastika i tihi klik.|Zvukovi: snimke s Freesounda autora {L} (sve CC0); Staklo i Drveni blok sintetizirao je Chess 67.|Filc na drvu|Mekano, malo svjetlije|Filc na platnu|Prigušeno, ploča na smotavanje|Teški filc|Otežane figure, dublje
hu|Koppints egy hangra a meghallgatásához. Valódi felvételek (CC0): fa, filc, műanyag és egy halk kattanás.|Hangok: Freesound-felvételek tőlük: {L} (mind CC0); az Üveg és a Fatömb hangot a Chess 67 szintetizálta.|Filc fán|Lágy, kicsit fényesebb|Filc vásznon|Tompa, feltekerhető tábla|Nehéz filc|Súlyozott bábuk, mélyebb
id|Ketuk suara untuk mendengarnya. Rekaman asli (CC0): kayu, kain felt, plastik, dan klik halus.|Suara: rekaman dari Freesound oleh {L} (semua CC0); Kaca dan Balok kayu disintesis oleh Chess 67.|Felt di kayu|Lembut, sedikit lebih terang|Felt di kain|Teredam, papan gulung|Felt berat|Buah berpemberat, lebih dalam
it|Tocca un suono per ascoltarlo. Registrazioni vere (CC0): legno, feltro, plastica e un clic discreto.|Suoni: registrazioni da Freesound di {L} (tutte CC0); Vetro e Blocco di legno sono sintetizzati da Chess 67.|Feltro su legno|Morbido, un po’ più brillante|Feltro su tela|Ovattato, scacchiera arrotolabile|Feltro pesante|Pezzi appesantiti, più grave
ja|音をタップして試聴。本物の録音（CC0）：木、フェルト、プラスチック、控えめなクリック。|効果音：Freesoundの{L}による録音（すべてCC0）。ガラスと木魚ブロックはChess 67が合成。|木の盤とフェルト|柔らかく、少し明るめ|布の盤とフェルト|こもった音、巻き取り式の盤|重いフェルト|重り入りの駒、低め
ko|소리를 눌러 들어보세요. 실제 녹음(CC0): 나무, 펠트, 플라스틱, 조용한 클릭음.|효과음: {L}의 Freesound 녹음(모두 CC0). 유리와 우드블록은 Chess 67이 합성했습니다.|나무 위 펠트|부드럽고 조금 더 밝음|천 위 펠트|먹먹한, 말아 쓰는 체스판|묵직한 펠트|무게추 기물, 더 깊은 소리
lt|Palieskite garsą, kad išgirstumėte. Tikri įrašai (CC0): medis, veltinis, plastikas ir tylus spragtelėjimas.|Garsai: Freesound įrašai, autoriai {L} (visi CC0); „Stiklas“ ir „Medinė kaladėlė“ susintetinti Chess 67.|Veltinis ant medžio|Švelnus, kiek skaidresnis|Veltinis ant audinio|Duslus, suvyniojama lenta|Sunkus veltinis|Pasunkintos figūros, žemesnis
ms|Ketik bunyi untuk mendengarnya. Rakaman sebenar (CC0): kayu, felt, plastik dan klik perlahan.|Bunyi: rakaman daripada Freesound oleh {L} (semua CC0); Kaca dan Blok kayu disintesis oleh Chess 67.|Felt atas kayu|Lembut, sedikit lebih terang|Felt atas kain|Teredam, papan gulung|Felt berat|Buah berpemberat, lebih dalam
nb|Trykk på en lyd for å høre den. Ekte opptak (CC0): tre, filt, plast og et stille klikk.|Lyder: opptak fra Freesound av {L} (alle CC0); Glass og Treblokk er syntetisert av Chess 67.|Filt på tre|Myk, litt lysere|Filt på stoff|Dempet, rullebrett|Tung filt|Brikker med lodd, dypere
nl|Tik op een geluid om het te horen. Echte opnames (CC0): hout, vilt, plastic en een zachte klik.|Geluiden: opnames van Freesound door {L} (allemaal CC0); Glas en Houtblok zijn gesynthetiseerd door Chess 67.|Vilt op hout|Zacht, iets helderder|Vilt op doek|Gedempt, oprolbaar bord|Zwaar vilt|Verzwaarde stukken, dieper
pl|Stuknij dźwięk, aby go usłyszeć. Prawdziwe nagrania (CC0): drewno, filc, plastik i cichy klik.|Dźwięki: nagrania z Freesound autorstwa {L} (wszystkie CC0); Szkło i Klocek drewniany zsyntetyzował Chess 67.|Filc na drewnie|Miękki, odrobinę jaśniejszy|Filc na płótnie|Stłumiony, rolowana szachownica|Ciężki filc|Dociążone figury, głębszy
pt-BR|Toque em um som para ouvi-lo. Gravações reais (CC0): madeira, feltro, plástico e um clique discreto.|Sons: gravações do Freesound por {L} (todas CC0); Vidro e Bloco de madeira são sintetizados pelo Chess 67.|Feltro na madeira|Suave, um pouco mais brilhante|Feltro no tecido|Abafado, tabuleiro de enrolar|Feltro pesado|Peças com peso, mais grave
pt-PT|Toca num som para o ouvires. Gravações reais (CC0): madeira, feltro, plástico e um clique discreto.|Sons: gravações do Freesound de {L} (todas CC0); Vidro e Bloco de madeira são sintetizados pelo Chess 67.|Feltro em madeira|Suave, um pouco mais vivo|Feltro em tecido|Abafado, tabuleiro de enrolar|Feltro pesado|Peças com peso, mais grave
ro|Atinge un sunet ca să îl asculți. Înregistrări reale (CC0): lemn, fetru, plastic și un clic discret.|Sunete: înregistrări de pe Freesound de {L} (toate CC0); Sticlă și Bloc de lemn sunt sintetizate de Chess 67.|Fetru pe lemn|Moale, puțin mai luminos|Fetru pe pânză|Înfundat, tablă rulabilă|Fetru greu|Piese cu greutăți, mai grav
ru|Нажмите на звук, чтобы послушать. Настоящие записи (CC0): дерево, фетр, пластик и тихий щелчок.|Звуки: записи с Freesound от {L} (все CC0); «Стекло» и «Деревянный брусок» синтезированы Chess 67.|Фетр по дереву|Мягкий, чуть звонче|Фетр по ткани|Приглушённый, свёртывающаяся доска|Тяжёлый фетр|Утяжелённые фигуры, глуше
sk|Ťuknutím si zvuk prehráš. Skutočné nahrávky (CC0): drevo, plsť, plast a tiché cvaknutie.|Zvuky: nahrávky z Freesound od {L} (všetko CC0); Sklo a Drevený blok vytvoril synteticky Chess 67.|Plsť na dreve|Jemný, o niečo jasnejší|Plsť na plátne|Tlmený, rolovacia šachovnica|Ťažká plsť|Zaťažené figúry, hlbší
sl|Tapni zvok, da ga slišiš. Pravi posnetki (CC0): les, klobučevina, plastika in tih klik.|Zvoki: posnetki s Freesounda avtorjev {L} (vsi CC0); Steklo in Lesen blok je sintetiziral Chess 67.|Klobučevina na lesu|Mehko, malo svetlejše|Klobučevina na platnu|Pridušeno, zvitljiva deska|Težka klobučevina|Obtežene figure, globlje
sr|Додирни звук да га чујеш. Прави снимци (CC0): дрво, филц, пластика и тих клик.|Звукови: снимци са Freesound-а аутора {L} (сви CC0); Стакло и Дрвени блок синтетизовао је Chess 67.|Филц на дрвету|Меко, мало светлије|Филц на платну|Пригушено, табла на увијање|Тешки филц|Отежане фигуре, дубље
sv|Tryck på ett ljud för att höra det. Riktiga inspelningar (CC0): trä, filt, plast och ett tyst klick.|Ljud: inspelningar från Freesound av {L} (alla CC0); Glas och Träblock är syntetiserade av Chess 67.|Filt på trä|Mjukt, lite ljusare|Filt på duk|Dämpat, rullbräde|Tung filt|Viktade pjäser, djupare
th|แตะเสียงเพื่อฟัง เสียงบันทึกจริง (CC0): ไม้ สักหลาด พลาสติก และเสียงคลิกเบา ๆ|เสียง: บันทึกจาก Freesound โดย {L} (ทั้งหมด CC0) เสียงแก้วและบล็อกไม้สังเคราะห์โดย Chess 67|สักหลาดบนไม้|นุ่ม ใสขึ้นเล็กน้อย|สักหลาดบนผ้า|ทุ้มอู้ กระดานแบบม้วน|สักหลาดหนัก|หมากถ่วงน้ำหนัก เสียงลึกกว่า
tr|Dinlemek için bir sese dokun. Gerçek kayıtlar (CC0): ahşap, keçe, plastik ve sessiz bir tık.|Sesler: {L} tarafından Freesound kayıtları (tümü CC0); Cam ve Tahta blok Chess 67 tarafından sentezlendi.|Ahşapta keçe|Yumuşak, biraz daha parlak|Bezde keçe|Boğuk, rulo tahta|Ağır keçe|Ağırlıklı taşlar, daha tok
uk|Торкніться звуку, щоб почути. Справжні записи (CC0): дерево, фетр, пластик і тихе клацання.|Звуки: записи з Freesound від {L} (усі CC0); «Скло» та «Дерев’яний брусок» синтезовані Chess 67.|Фетр по дереву|М’який, трохи дзвінкіший|Фетр по тканині|Приглушений, згортна дошка|Важкий фетр|Обважнені фігури, глибший
ur|سننے کے لیے کسی آواز پر ٹیپ کریں۔ اصلی ریکارڈنگز (CC0): لکڑی، فیلٹ، پلاسٹک اور ایک ہلکی کلک۔|آوازیں: Freesound سے {L} کی ریکارڈنگز (سب CC0)؛ شیشہ اور لکڑی کا بلاک Chess 67 نے تیار کیے ہیں۔|لکڑی پر فیلٹ|نرم، ذرا روشن|کپڑے پر فیلٹ|دبی ہوئی، رول اپ بورڈ|بھاری فیلٹ|وزنی مہرے، گہری آواز
vi|Chạm vào âm thanh để nghe thử. Bản ghi thật (CC0): gỗ, nỉ, nhựa và tiếng tách nhẹ.|Âm thanh: bản ghi từ Freesound của {L} (tất cả CC0); Thủy tinh và Mõ gỗ do Chess 67 tổng hợp.|Nỉ trên gỗ|Êm, sáng hơn một chút|Nỉ trên vải|Trầm đục, bàn cờ cuộn|Nỉ nặng|Quân có đối trọng, trầm hơn
zh-Hans|点按音效即可试听。真实录音（CC0）：木头、毛毡、塑料和轻微的点击声。|音效：来自 Freesound 的录音，作者 {L}（均为 CC0）；玻璃和木鱼由 Chess 67 合成。|木盘毛毡|柔和，稍明亮|布盘毛毡|沉闷，卷式棋盘|加重毛毡|配重棋子，更低沉
zh-Hant|點按音效即可試聽。真實錄音（CC0）：木頭、毛氈、塑膠和輕微的點擊聲。|音效：來自 Freesound 的錄音，作者 {L}（均為 CC0）；玻璃和木魚由 Chess 67 合成。|木盤毛氈|柔和，稍明亮|布盤毛氈|悶沉，捲式棋盤|加重毛氈|配重棋子，更低沉
"""

rows = dict((r.split("|")[0], r.split("|")[1:]) for r in T.strip().split("\n"))
locales = os.path.join(ROOT, "public", "locales")
EN = json.load(open(os.path.join(ROOT, "src", "locales", "en.json"), encoding="utf8"))
codes = [f[:-5] for f in sorted(os.listdir(locales)) if f.endswith(".json")]
missing = [c for c in codes if c not in rows]
assert not missing, ("no translation for", missing)
for code in codes:
    v = rows[code]
    assert len(v) == len(K), (code, len(v))
    v = [s.replace("{L}", "Amatsuuu, JJTaynos, MattyCauldron, taure, IENBA, DesignDean") for s in v]
    p = os.path.join(locales, f"{code}.json")
    d = json.load(open(p, encoding="utf8"))
    d.update(zip(K, v))
    d = {k: x for k, x in d.items() if k in EN}  # drop the sentences this version replaced
    open(p, "w", encoding="utf8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
print("v110 strings added to", len(codes), "locales")
