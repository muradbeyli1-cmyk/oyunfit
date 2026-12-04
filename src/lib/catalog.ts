export type CategoryId = "diqqet" | "yaddas" | "mentiq" | "vizual" | "sozlu";

export const CATEGORIES: {
  id: CategoryId;
  name: string;
  color: string;
  icon: string;
  desc: string;
}[] = [
  { id: "diqqet", name: "Diqqət", color: "#f97316", icon: "🎯", desc: "Fokuslanma, reaksiya nəzarəti və davamlı diqqət" },
  { id: "yaddas", name: "Yaddaş", color: "#8b5cf6", icon: "🧠", desc: "Qısamüddətli, vizual və eşitmə yaddaşı" },
  { id: "mentiq", name: "Məntiq", color: "#0ea5e9", icon: "🧩", desc: "Məntiqi düşüncə, planlama və riyazi bacarıq" },
  { id: "vizual", name: "Vizual Zəka", color: "#10b981", icon: "👁️", desc: "Vizuallaşdırma, məkan qavrayışı və müqayisə" },
  { id: "sozlu", name: "Sözlü Zəka", color: "#ec4899", icon: "📚", desc: "Söz ehtiyatı, anlayışlandırma və dil bacarığı" },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  CategoryId,
  (typeof CATEGORIES)[number]
>;

export type GameMeta = {
  id: string;
  name: string;
  cat: CategoryId;
  skills: string[];
  icon: string;
  desc: string;
  how: string;
};

const g = (
  id: string,
  name: string,
  cat: CategoryId,
  skills: string[],
  icon: string,
  desc: string,
  how: string,
): GameMeta => ({ id, name, cat, skills, icon, desc, how });

export const GAMES: GameMeta[] = [
  // ───────── Diqqət
  g("gozumden-qacmaz", "Gözümdən Qaçmaz", "diqqet", ["Vizual diqqət", "Vizual axtarış", "Müqayisə"], "🔍", "Çoxlu şəkil arasında fərqli olanı sürətlə tap.", "Ekrandakı oxşar şəkillər arasında fərqli olanı tapıb üzərinə toxun."),
  g("deve-cuce", "Dev–Cırtdan", "diqqet", ["Reaksiya nəzarəti", "Fokuslanma", "Bölünmüş diqqət"], "🐘", "Şəklin ölçüsünə görə düzgün düyməni sürətlə seç.", "Şəkil böyük gələndə «Dev», kiçik gələndə «Cırtdan» düyməsinə bas. «TƏRS» yazısı çıxanda qayda dəyişir!"),
  g("reng-qarisigi", "Rəng Qarışıqlığı", "diqqet", ["Bölünmüş diqqət", "Reaksiya nəzarəti", "Davamlı diqqət"], "🎨", "Sözün yox, yazıldığı rəngi seç.", "Sözün nə yazdığına yox, hansı rənglə yazıldığına bax və o rəngi seç."),
  g("pes-pese", "Peş-Peşə", "diqqet", ["Davamlı diqqət", "Vizual tanıma", "Qısamüddətli yaddaş"], "🔁", "Ardıcıl gələn fiqurların əvvəlkinin eynisi olub-olmadığını de.", "Hər yeni fiqurun bir əvvəlkinin eynisi olub-olmadığını «Bəli» və ya «Xeyr» ilə cavabla."),
  g("tek-cut", "Tək mi, Cüt mü?", "diqqet", ["Vizual axtarış", "Planlama", "Müqayisə"], "🔢", "Ədədin tək, yoxsa cüt olduğunu sürətlə müəyyən et.", "Ekrandakı ədədin tək və ya cüt olduğunu seç."),
  g("dagin-otaq", "Dağınıq Otaq", "diqqet", ["Vizual diqqət", "Vizual axtarış", "Vizual yaddaş"], "🛋️", "Dağınıq otaqda göstərilən əşyaların hamısını tap.", "Yuxarıda göstərilən əşyanın otaqdakı bütün nüsxələrinə toxun. Səhv toxunuşlar xalı azaldır."),
  g("ucan-quslar", "Uçan Quşlar", "diqqet", ["Davamlı diqqət", "Reaksiya nəzarəti", "Vizual diqqət"], "🐦", "Yalnız hədəf quşlara toxun.", "Ekranda uçan quşlardan yalnız göstərilən hədəf quşa toxun. Digərlərinə toxunma!"),
  g("izle", "İzlə", "diqqet", ["Davamlı diqqət", "Vizual izləmə", "Fokuslanma"], "🎱", "Hərəkət edən toplar arasında işarələnmiş topları izlə.", "Əvvəlcə işarələnmiş toplara bax. Toplar hərəkət etdikdən sonra həmin topları tap."),
  g("eyni-tap", "Eynisini Tap", "diqqet", ["Vizual diqqət", "Vizual axtarış", "Müqayisə"], "🟦", "Nümunə ilə eyni fiqurları tap.", "Yuxarıdakı nümunə ilə rəngi və forması tam eyni olan fiquru seç."),
  g("cutu-yoxdur", "Cütü Yoxdur", "diqqet", ["Vizual diqqət", "Vizual axtarış", "Müqayisə"], "🧦", "Cütü olmayan fiquru tap.", "Fiqurların hamısının cütü var, yalnız biri istisnadır. Cütü olmayanı tap."),
  g("ededleri-sirala", "Ədədləri Sırala", "diqqet", ["Vizual axtarış", "Müqayisə", "Planlama"], "🔟", "Ədədlərə kiçikdən böyüyə doğru toxun.", "Səpələnmiş ədədlərə ən kiçikdən başlayaraq artan sıra ilə toxun."),

  // ───────── Yaddaş
  g("yaddas-kartlari", "Yaddaş Kartları", "yaddas", ["Vizual axtarış", "Planlama", "Məkan yaddaşı"], "🃏", "Kartları çevir və cütləri tap.", "Kartları çevirərək eyni şəkilli cütləri tap. Bütün cütləri tapanda oyun bitir."),
  g("yuz-tanima", "Üz Tanıma", "yaddas", ["Vizual yaddaş", "Sosial bacarıq", "Vizual tanıma"], "🧑", "Gördüyün üzləri xatırla.", "Göstərilən üzləri yadda saxla. Sonra göstərilən üzün əvvəl olub-olmadığını cavabla."),
  g("renkli-lampalar", "Rəngli Lampalar", "yaddas", ["Qısamüddətli yaddaş", "Davamlı diqqət", "Eşitmə yaddaşı"], "💡", "Lampaların yanma ardıcıllığını təkrarla.", "Lampaların yanma ardıcıllığını izlə və eyni ardıcıllıqla toxun."),
  g("aletlerim", "Alətlərim", "yaddas", ["Vizual yaddaş", "Eşitmə yaddaşı", "Qərar vermə"], "🎸", "Musiqi alətlərinin səslərini sıra ilə təkrarla.", "Alətlərin çalma ardıcıllığını dinlə və eyni sırada toxun. (Səs aç!)"),
  g("qus-sesleri", "Quş Səsləri", "yaddas", ["Eşitmə yaddaşı", "Qısamüddətli yaddaş", "Davamlı diqqət"], "🦜", "Quşların səs ardıcıllığını yadda saxla.", "Quşların səs sırasını dinlə və eyni sırada quşlara toxun. (Səs aç!)"),
  g("sesli-reqemler", "Səsli Rəqəmlər", "yaddas", ["Qısamüddətli yaddaş", "Davamlı diqqət", "Eşitmə yaddaşı"], "🔊", "Səsləndirilən rəqəmləri yadda saxla.", "Rəqəmlər səslənəcək. Dinlə və eşitdiyin rəqəmlərin ardıcıllığını seç. (Səs aç!)"),
  g("reqemleri-xatirla", "Rəqəmləri Xatırla", "yaddas", ["Qısamüddətli yaddaş", "Rəqəm yaddaşı", "Fokuslanma"], "🔢", "Göstərilən rəqəmləri xatırla.", "Rəqəmlərə diqqətlə bax, sonra düzgün ardıcıllığı tap."),
  g("herfleri-xatirla", "Hərfləri Xatırla", "yaddas", ["Qısamüddətli yaddaş", "Sözlü yaddaş", "Fokuslanma"], "🔤", "Göstərilən hərfləri xatırla.", "Hərflərə diqqətlə bax, sonra düzgün ardıcıllığı tap."),
  g("soz-yaddasi", "Söz Yaddaşı", "yaddas", ["Sözlü yaddaş", "Vizual yaddaş", "Vizual diqqət"], "📝", "Göstərilən sözləri yadda saxla.", "Sözlərə diqqətlə bax. Sonra hansı sözün göstərildiyini seç."),
  g("gorsel-xatirlama", "Vizual Xatırlama", "yaddas", ["Vizual yaddaş", "Sözlü yaddaş", "Vizual diqqət"], "🖼️", "Hansı şəklin çatışmadığını xatırla.", "Şəkilləri yadda saxla. Sonra hansı şəklin yoxa çıxdığını tap."),
  g("gordum-gormedim", "Gördüm–Görmədim", "yaddas", ["Vizual yaddaş", "Davamlı diqqət", "Qısamüddətli yaddaş"], "👀", "Şəklin əvvəl göstərilib-göstərilmədiyini de.", "Şəkilləri yadda saxla. Sonra göstərilən şəklin əvvəl olub-olmadığını cavabla."),
  g("sekiller-ve-reng", "Fiqurlar və Rənglər", "yaddas", ["Vizual yaddaş", "Vizual tanıma", "Fokuslanma"], "🔷", "Fiqurların formasını və rəngini xatırla.", "Rəngli fiqurları yadda saxla. Sonra göstərilmiş fiquru tap."),
  g("naxis-xatirlama", "Naxışı Xatırla", "yaddas", ["Məkan yaddaşı", "Qısamüddətli yaddaş", "Vizuallaşdırma"], "🔳", "Naxışı yadda saxla və təkrarla.", "Qutularda yanan naxışı yadda saxla və eyni qutulara toxunaraq bərpa et."),
  g("xerite-xatirlama", "Xəritəni Xatırla", "yaddas", ["Vizual yaddaş", "Məkan yaddaşı", "Uzunmüddətli yaddaş"], "🗺️", "Xəritədəki yerlərin yerini xatırla.", "Xəritədə göstərilən obyektlərin yerini yadda saxla və sonra onları yerinə qoy."),
  g("ciz-gorek", "Çək Görək", "yaddas", ["Qısamüddətli yaddaş", "Vizuallaşdırma", "Planlama"], "✏️", "Çəkilən xətti nöqtələri birləşdirərək təkrarla.", "Nöqtələr arasında çəkilən yolu yadda saxla və eyni sırayla nöqtələrə toxun."),
  g("coxlu-is", "Çoxlu İş", "yaddas", ["Bölünmüş diqqət", "Qısamüddətli yaddaş", "Riyazi bacarıq"], "🤹", "Həm xatırla, həm hesabla.", "Eyni anda həm hərfləri yadda saxla, həm də ədədləri topla. Sonra hər ikisini cavabla."),
  g("sekil-tanima", "Şəkil Tanıma", "yaddas", ["Vizual tanıma", "Anlayışlandırma", "Vizual diqqət"], "📸", "Qısa göstərilən şəkli tanı.", "Şəkil qısa müddətə göstərilir. Sonra onun hansı olduğunu seç."),

  // ───────── Məntiq
  g("mentiq-toplari", "Məntiq Topları", "mentiq", ["Əqli nəticə", "Planlama", "Vizuallaşdırma"], "🔴", "5 topun gizli sırasını məntiqlə tap.", "Topların gizli sırasını tapmaq üçün tapmaca ver. Yaşıl nişan: düz yer, sarı: düz rəng, yanlış yer."),
  g("kuleler", "Qüllələr", "mentiq", ["Planlama", "Əqli nəticə", "Məkan qavrayışı"], "🗼", "Disklərı birinci çubuqdan üçüncüyə daşı.", "Disklər bir-bir daşınır, kiçik disk üzərinə böyük disk qoyula bilməz. Hamısını sağ çubuğa daşı."),
  g("kub-sayi", "Kub Sayı", "mentiq", ["Əqli nəticə", "Məkan qavrayışı", "Saymaq bacarığı"], "🧊", "Şəkildəki kubların sayını tap.", "Pilləkən formasındakı kubları say və düzgün cavabı seç."),
  g("muqayise-operatorlari", "Müqayisə Operatorları", "mentiq", ["Məntiqi düşüncə", "Riyazi bacarıq", "Müqayisə"], "⚖️", "İki ifadəni müqayisə et: <, = və ya >.", "İki hesab ifadəsinin nəticəsini müqayisə et və düzgün işarəni seç."),
  g("hereketli-toplar", "Hərəkətli Toplar", "mentiq", ["Vizual izləmə", "Saymaq bacarığı", "Vizual diqqət"], "🟠", "Hərəkət edən topların sayını say.", "Toplar hərəkət edir. Dayandıqdan sonra soruşulan rəngdə neçə top olduğunu seç."),
  g("serti-ifadeler", "Şərti İfadələr", "mentiq", ["Məntiqi düşüncə", "Planlama", "Davamlı diqqət"], "🔀", "«Əgər... onda...» qaydasına əməl et.", "Yuxarıdakı qaydanı oxu və fiqura uyğun olaraq sol və ya sağ düyməni seç."),
  g("reng-coxlugu", "Rəng Çoxluğu", "mentiq", ["Saymaq bacarığı", "Müqayisə", "Əqli nəticə"], "🟣", "Hansı rəngdən daha çox var?", "Ekrandakı dairələri say və sayı ən çox olan rəngi seç."),
  g("emeliyyati-dogrula", "Əməliyyatı Doğrula", "mentiq", ["Riyazi bacarıq", "Qərar vermə", "Əməliyyat sürəti"], "✅", "Hesab əməliyyatının doğru olub-olmadığını seç.", "Ekrandakı bərabərliyin doğru və ya səhv olduğunu müəyyən et."),
  g("riyaziyyat-oyunu", "Riyaziyyat Oyunu", "mentiq", ["Riyazi bacarıq", "Məntiqi düşüncə", "Müqayisə"], "➕", "Hesab məsələlərini həll et.", "Hesab məsələsinin düzgün cavabını variantlardan seç."),
  g("onu-tap", "10-u Tap", "mentiq", ["Riyazi bacarıq", "Planlama", "Vizual diqqət"], "🔟", "Cəmi 10 edən ədəd cütlərini tap.", "Cəmi 10 edən iki ədədə toxun. Bütün cütləri tapmağa çalış."),
  g("interaktiv-zeka", "İnteraktiv Zəka Sualı", "mentiq", ["Əqli nəticə", "Məntiqi düşüncə", "Vizual tanıma"], "💭", "Ardıcıllığın növbəti elementini tap.", "Ədəd və ya fiqur ardıcıllığındakı qanunauyğunluğu tap və növbəti elementi seç."),

  // ───────── Vizual
  g("tangram", "Tangram", "vizual", ["Vizuallaşdırma", "Qərar vermə", "Planlama"], "📐", "Hissələri birləşdirib lövhəni tamamla.", "Hissəni seç, lövhədə yerləşdirmək istədiyin xanaya toxun. Çevirmək üçün «↻» düyməsini istifadə et."),
  g("aynalama", "Aynalama", "vizual", ["Vizuallaşdırma", "Vizual diqqət", "Müqayisə"], "🪞", "Naxışın güzgü əksini tap.", "Soldakı naxışın güzgüdəki (üfüqi) əksini variantlardan seç."),
  g("cevir-tap", "Çevir Tap", "vizual", ["Vizuallaşdırma", "Vizual diqqət", "Reaksiya nəzarəti"], "🔄", "Fiqurun fırlanmış halını tap.", "Fiqurun yalnız fırlanmış (güzgü əksi olmayan) variantını seç."),
  g("sag-el-sol-el", "Sağ Əl Sol Əl", "vizual", ["Vizuallaşdırma", "Vizual diqqət", "Əqli nəticə"], "🖐️", "Əlin sağ yoxsa sol olduğunu de.", "Fırlanmış əlin sağ və ya sol əl olduğunu müəyyən et."),
  g("murekkeb-fiqurlar", "Mürəkkəb Fiqurlar", "vizual", ["Vizuallaşdırma", "Vizual diqqət", "Əqli nəticə"], "🧱", "Hansı fiqurun içində nümunə gizlənib?", "Nümunə fiqur hansı mürəkkəb şəklin içində tam şəkildə var? Onu seç."),
  g("kolgeni-tap", "Kölgəni Tap", "vizual", ["Vizual tanıma", "Vizual diqqət", "Müqayisə"], "🌑", "Şəklin kölgəsini tap.", "Göstərilən şəklin kölgəsini variantlardan seç."),
  g("ferqli-sekli-tap", "Fərqli Şəkli Tap", "vizual", ["Vizual diqqət", "Vizual axtarış", "Müqayisə"], "🧐", "Digərlərindən fərqli şəkli tap.", "Şəkillərin hamısı eynidir, yalnız biri fərqlidir. Onu tap."),
  g("eksik-hisseni-tap", "Əskik Hissəni Tap", "vizual", ["Vizuallaşdırma", "Əqli nəticə", "Vizual diqqət"], "🧩", "Naxışdakı boşluğa uyğun hissəni tap.", "Cədvəldəki qanunauyğunluğu tap və çatışmayan hissəni seç."),

  // ───────── Sözlü
  g("adlandirma", "Adlandırma", "sozlu", ["Söz ehtiyatı", "Sözlərin axıcılığı", "Əqli nəticə"], "🏷️", "Şəklin adını seç.", "Göstərilən şəklin düzgün adını variantlardan seç."),
  g("eyni-zidd-menali", "Sinonim–Antonim", "sozlu", ["Söz ehtiyatı", "Sözlərin axıcılığı"], "↔️", "Eyni və əks mənalı sözləri tap.", "Soruda istənilən mənaya (eyni və ya əks) uyğun sözü seç."),
  g("sozu-tamamla", "Sözü Tamamla", "sozlu", ["Söz ehtiyatı", "Sözlərin axıcılığı", "Əqli nəticə"], "🔡", "Sözdəki çatışmayan hərfi tap.", "Sözdəki boşluğa uyğun gələn hərfi seç."),
  g("gizli-sozu-tap", "Gizli Sözü Tap", "sozlu", ["Söz ehtiyatı", "Vizual axtarış", "Anlayışlandırma"], "🕵️", "Hərflər arasında gizlənmiş sözü tap.", "Hərflər sırasının içində gizlənmiş sözü variantlardan seç."),
  g("tesnifat", "Təsnifat", "sozlu", ["Söz ehtiyatı", "Anlayışlandırma", "Bölünmüş diqqət"], "🗂️", "Qrupa aid olmayanı tap.", "Dörd şəkildən üçü eyni qrupdandır. Artıq olanı tap."),
  g("elaqeni-tap", "Əlaqəni Tap", "sozlu", ["Anlayışlandırma", "Müqayisə", "Bölünmüş diqqət"], "🔗", "Sözlər arasındakı əlaqəni tap.", "Birinci cütdəki əlaqəni tap və ikinci cütü həmin əlaqəyə uyğun tamamla."),
  g("vizual-tesvir", "Vizual Təsvir", "sozlu", ["Anlayışlandırma", "Vizual diqqət", "Davamlı diqqət"], "🖍️", "Təsvirə uyğun şəkli tap.", "Verilən qrupa aid olan şəkli seç."),
  g("tap-gorek", "Tap Görək", "sozlu", ["Vizual tanıma", "Anlayışlandırma", "Vizual diqqət"], "🔎", "Adı deyilən əşyanı şəkillər arasında tap.", "Yuxarıda adı yazılan əşyanı şəkillər arasından tap və toxun."),
];

export const GAME_MAP = Object.fromEntries(GAMES.map((x) => [x.id, x])) as Record<string, GameMeta>;

export function gamesByCategory(cat: CategoryId) {
  return GAMES.filter((x) => x.cat === cat);
}

export function startLevel(age: number): number {
  return Math.max(1, Math.min(5, Math.ceil((age - 3) / 2)));
}
