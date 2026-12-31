// [..., highlight] [convert, language, currency, "$" means, auto, updated, loading, original, restore]
const I18N = {
cs:['Převádět ceny','Jazyk','Zobrazit ceny v','Znak „$“ znamená','Automaticky','Kurzy aktualizovány','Načítání kurzů…','Původně','Obnovit','Zvýraznit převedené ceny'],
da:['Omregn priser','Sprog','Vis priser i','“$” betyder','Automatisk','Kurser opdateret','Henter kurser…','Original','Gendan','Fremhæv omregnede priser'],
de:['Preise umrechnen','Sprache','Preise anzeigen in','„$“ bedeutet','Automatisch','Kurse aktualisiert','Kurse werden geladen…','Original','Wiederherstellen','Umgerechnete Preise hervorheben'],
el:['Μετατροπή τιμών','Γλώσσα','Εμφάνιση τιμών σε','Το «$» σημαίνει','Αυτόματα','Ενημέρωση ισοτιμιών','Φόρτωση ισοτιμιών…','Αρχική','Επαναφορά','Επισήμανση μετατρεμμένων τιμών'],
en:['Convert prices','Language','Show prices in','“$” means','Auto','Rates updated','Loading rates…','Original','Restore','Highlight converted prices'],
es:['Convertir precios','Idioma','Mostrar precios en','«$» significa','Automático','Tipos actualizados','Cargando tipos…','Original','Restaurar','Resaltar precios convertidos'],
fi:['Muunna hinnat','Kieli','Näytä hinnat valuutassa','”$” tarkoittaa','Automaattinen','Kurssit päivitetty','Ladataan kursseja…','Alkuperäinen','Palauta','Korosta muunnetut hinnat'],
fr:['Convertir les prix','Langue','Afficher les prix en','« $ » signifie','Automatique','Taux mis à jour','Chargement des taux…','Original','Rétablir','Surligner les prix convertis'],
hi:['कीमतें बदलें','भाषा','कीमतें इसमें दिखाएँ','“$” का अर्थ','स्वचालित','दरें अपडेट हुईं','दरें लोड हो रही हैं…','मूल','वापस लाएँ','बदली गई कीमतें हाइलाइट करें'],
hu:['Árak átváltása','Nyelv','Cél pénznem','A „$” jelentése','Automatikus','Árfolyam frissítve','Árfolyam betöltése…','Eredeti','Visszaállítás','Átváltott árak kiemelése'],
id:['Konversi harga','Bahasa','Tampilkan harga dalam','“$” berarti','Otomatis','Kurs diperbarui','Memuat kurs…','Asli','Pulihkan','Sorot harga hasil konversi'],
it:['Converti i prezzi','Lingua','Mostra i prezzi in','“$” significa','Automatico','Tassi aggiornati','Caricamento tassi…','Originale','Ripristina','Evidenzia i prezzi convertiti'],
ja:['価格を換算','言語','表示通貨','「$」の意味','自動','レート更新日時','レートを読み込み中…','元の価格','元に戻す','換算した価格を強調表示'],
ko:['가격 환산','언어','표시 통화','“$”의 의미','자동','환율 업데이트','환율 불러오는 중…','원래 가격','되돌리기','환산한 가격 강조 표시'],
nl:['Prijzen omrekenen','Taal','Prijzen tonen in','“$” betekent','Automatisch','Koersen bijgewerkt','Koersen laden…','Origineel','Herstellen','Omgerekende prijzen markeren'],
no:['Konverter priser','Språk','Vis priser i','«$» betyr','Automatisk','Kurser oppdatert','Henter kurser…','Original','Gjenopprett','Uthev konverterte priser'],
pl:['Przeliczaj ceny','Język','Pokazuj ceny w','„$” oznacza','Automatycznie','Kursy zaktualizowane','Wczytywanie kursów…','Oryginał','Przywróć','Wyróżniaj przeliczone ceny'],
pt:['Converter preços','Idioma','Mostrar preços em','“$” significa','Automático','Taxas atualizadas','A carregar taxas…','Original','Repor','Destacar preços convertidos'],
ro:['Convertește prețurile','Limbă','Afișează prețurile în','„$” înseamnă','Automat','Cursuri actualizate','Se încarcă cursurile…','Original','Restabilește','Evidențiază prețurile convertite'],
ru:['Конвертировать цены','Язык','Показывать цены в','«$» означает','Авто','Курсы обновлены','Загрузка курсов…','Оригинал','Вернуть','Выделять пересчитанные цены'],
sv:['Omvandla priser','Språk','Visa priser i','”$” betyder','Automatiskt','Kurser uppdaterade','Hämtar kurser…','Original','Återställ','Markera omvandlade priser'],
tr:['Fiyatları dönüştür','Dil','Fiyat para birimi','“$” anlamı','Otomatik','Kurlar güncellendi','Kurlar yükleniyor…','Orijinal','Geri al','Dönüştürülen fiyatları vurgula'],
uk:['Конвертувати ціни','Мова','Показувати ціни в','«$» означає','Авто','Курси оновлено','Завантаження курсів…','Оригінал','Повернути','Виділяти конвертовані ціни'],
zh:['换算价格','语言','价格显示币种','“$”代表','自动','汇率更新时间','正在加载汇率…','原价','还原','高亮显示换算后的价格']
};
const tr = lang => {
  const [enabled, language, target, dollar, auto, updated, loading, original, restore, highlight] = I18N[lang] || I18N.en;
  return { enabled, lang: language, target, dollar, auto, updated, loading, original, restore, highlight };
};
const localeOf = lang => lang === 'en' ? 'en-US' : lang;
