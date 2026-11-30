/**
 * Brand accent color. Prefer the Tamagui `$brand` theme token in Tamagui component
 * props; use this constant only in plain React Native style objects and non-Tamagui
 * APIs (RefreshControl, navigation options, SVG fills) where theme tokens don't resolve.
 */
export const BRAND_COLOR = '#f27a1a';

/**
 * Semantic accent colors. Same usage rule as {@link BRAND_COLOR}: prefer Tamagui
 * tokens (e.g. `$red10`, `$yellow10`) in Tamagui props, and use these constants only
 * for non-Tamagui APIs and SVG `fill` props where theme tokens do not resolve.
 */
export const DANGER_COLOR = '#ef4444';
export const WARNING_COLOR = '#f59e0b';

/**
 * Two-stop brand gradient for the promotional "secure payment" badge. A gradient
 * has no single Tamagui token, so its stops are centralized here (consumed via
 * expo-linear-gradient) instead of being hard-coded at the call site.
 */
export const BRAND_GRADIENT = ['#ff6c15', '#fe4c7f'] as const;

/**
 * Sıralama rozetinin ("En çok satan 3. ürün") üç duraklı arka plan gradyanı.
 * Bir gradyanın tek bir Tamagui token'ı olmadığı için durakları burada
 * merkezileştirildi; expo-linear-gradient ile tüketilir.
 */
export const RANKING_BADGE_GRADIENT = ['#f27a1a', '#f79a0f', '#ffbf00'] as const;

/**
 * Açık turuncu marka zeminli kutulardaki (#fff7ed; ürün detayında "Tüm … modellerini gör",
 * öne çıkan özellik kartları) turuncu yazı. Bu zeminde #c45a08 4.11:1, #ea580c 3.35:1 kalıyordu;
 * aynı tonun koyusu 4.60:1 ile WCAG AA'yı geçer. Koyu temada zemin koyu olduğundan açık şeftali
 * tonu kullanılır. Marka turuncusunun (`BRAND_COLOR`) kendisi bu sabitle değişmez.
 */
export const BRAND_TINT_TEXT_COLOR = '#b5560a';
export const BRAND_TINT_TEXT_COLOR_DARK = '#fed7aa';

/**
 * Açık turuncu marka zemini ve kenarı (sepette kampanya hediyesi kartları). Üstündeki turuncu
 * yazı `BRAND_TINT_TEXT_COLOR` ile okunur. Koyu temada yarı saydam turuncuya döner ki koyu
 * yüzeyde kaybolmasın. Tamagui prop'larında `$brandTint` / `$brandTintBorder` tercih edilmeli.
 */
export const BRAND_TINT_BACKGROUND_COLOR = '#fff7ed';
export const BRAND_TINT_BACKGROUND_COLOR_DARK = 'rgba(242, 122, 26, 0.08)';
export const BRAND_TINT_BORDER_COLOR = '#fed7aa';
export const BRAND_TINT_BORDER_COLOR_DARK = 'rgba(242, 122, 26, 0.25)';

/**
 * Checkout payment description badge color, used for texts such as
 * "Peşin fiyatına 3 taksit" under the secure payment badge.
 */
export const PAYMENT_DESCRIPTION_BADGE_COLOR = '#18b85f';

/**
 * İndirimli fiyat vurgusu. Açık temada web ile birebir aynı yeşil kullanılır; koyu
 * temada aynı ton yeterli kontrast vermediği için daha açık bir yeşile geçilir.
 * Bu iki değer `tamagui.config.ts` içinde `$discount` teması olarak tanımlanır, bu
 * yüzden Tamagui prop'larında `$discount` tercih edilmeli; buradaki sabitler yalnızca
 * token çözümlemeyen API'ler (SVG fill, RefreshControl vb.) içindir.
 */
export const DISCOUNT_COLOR = '#008040';
export const DISCOUNT_COLOR_DARK = '#2eb872';

/**
 * İndirim ve paket fiyat kartlarının hafif yeşil zemini. Koyu temada daha açık
 * vurgu rengi biraz daha yüksek alfa ile kullanılır; böylece kart zemini kaybolmaz.
 */
export const DISCOUNT_BACKGROUND_COLOR = 'rgba(0, 128, 64, 0.10)';
export const DISCOUNT_BACKGROUND_COLOR_DARK = 'rgba(46, 184, 114, 0.16)';

/**
 * İndirim oranı rozetinin ("-%20") kırmızı arka planı. Rozet kendi zeminini
 * taşıdığı ve üzerindeki metin her iki temada da beyaz kaldığı için tek bir
 * değerdir.
 */
export const DISCOUNT_RATE_BADGE_COLOR = '#cc0407';

/** Paket fiyat kartındaki "Kazancın" rozetinin sabit zemini. */
export const SAVINGS_BADGE_COLOR = '#cc0407';

/**
 * Paketsiz, tek başına alım fiyatının kırmızı vurgusu ("Tekli alırsan", "Ayrı ayrı alırsan").
 * Üstü çizili gösterilir; yanındaki yeşil `$discount` paket fiyatıyla karşılaştırma kurar.
 * Açık temada web ile birebir aynı kırmızı kullanılır; koyu temada bu ton zeminde okunmadığı
 * için daha açık bir kırmızıya geçilir. Tamagui prop'larında `$singlePrice` tercih edilmeli.
 */
export const SINGLE_PRICE_COLOR = '#cc0407';
export const SINGLE_PRICE_COLOR_DARK = '#f87171';

/**
 * WhatsApp marka yeşili. Marka rengi olduğu için temaya göre değişmez; yalnızca
 * WhatsApp destek aksiyonunda kullanılır.
 */
export const WHATSAPP_BRAND_COLOR = '#25D366';

/**
 * Dim scrim shown behind expandable panels/overlays (e.g. the checkout summary).
 * A scrim is a fixed semi-transparent black in both light and dark themes, so it
 * has no theme token; centralized here instead of being hard-coded per overlay.
 */
export const SCRIM_COLOR = 'rgba(0, 0, 0, 0.18)';

/**
 * Backdrop behind bottom sheets. Exposed as the `$overlay` theme color in
 * `tamagui.config.ts`; in Tamagui props prefer `$overlay` (via `AppSheetOverlay`)
 * and use this constant only where theme tokens do not resolve.
 */
export const SHEET_OVERLAY_COLOR = 'rgba(0, 0, 0, 0.5)';

/**
 * Haydi Asistan sohbet yüzeyleri. Marka turuncusu beyaz yazıyla 2,8:1 verdiği için yazılı dolgu
 * yüzeylerde kullanılmaz:
 * - Vurgu (`ASSISTANT_ACCENT_COLOR`): markanın koyu tonu, beyaz yazı/simgeyle 5,0:1. Müşteri
 *   balonu ve seçenek/bağlantı düğmelerinin simge kutusu bunu kullanır (web turuncu balon).
 * - Açık vurgu (`ASSISTANT_ACCENT_TINT_*`): şeftali zemin ve kenar; bağlantı düğmesi ile ok
 *   halkaları. Üstündeki yazı `brandTintText`. Koyu temada yarı saydam turuncuya döner ki koyu
 *   yüzeyde kaybolmasın.
 * - Canlı Destek: koyu WhatsApp yeşili (beyaz yazı 5,0:1).
 */
export const ASSISTANT_ACCENT_COLOR = '#b9500b';
export const ASSISTANT_ACCENT_TINT_COLOR = '#fff4eb';
export const ASSISTANT_ACCENT_TINT_COLOR_DARK = 'rgba(242, 122, 26, 0.18)';
export const ASSISTANT_ACCENT_TINT_BORDER_COLOR = '#fbd5b5';
export const ASSISTANT_ACCENT_TINT_BORDER_COLOR_DARK = 'rgba(242, 122, 26, 0.4)';
export const ASSISTANT_LIVE_SUPPORT_COLOR = '#15803d';

/**
 * Bilgi/uyarı kartı (profilde "E-Posta Adresinizi Doğrulamanız Gerekmektedir"): web'deki kartla aynı
 * tonlar. Turuncu yazı ve dolgu düğme (`NOTICE_COLOR`), şeftali zemin ve kenar. Koyu temada zemin
 * ve kenar yarı saydam turuncuya döner ki koyu yüzeyde kaybolmasın.
 */
export const NOTICE_COLOR = '#ff8b00';
export const NOTICE_BACKGROUND_COLOR = '#fff3e5';
export const NOTICE_BACKGROUND_COLOR_DARK = 'rgba(255, 139, 0, 0.16)';
export const NOTICE_BORDER_COLOR = '#ffdfbc';
export const NOTICE_BORDER_COLOR_DARK = 'rgba(255, 139, 0, 0.4)';

/**
 * Instagram marka gradyanı (sarı → turuncu → pembe → mor → mavi). Müşteri Memnuniyeti kartlarındaki renkli logo
 * bunu kullanır; bir gradyanın tek bir Tamagui token'ı olmadığı için durakları burada.
 */
export const INSTAGRAM_GRADIENT = ['#FEDA77', '#F58529', '#DD2A7B', '#8134AF', '#515BD4'] as const;

/**
 * Fotoğraf üzerine yazılan içerik (müşteri yorum kartı, koyu arka plan resmi üstündeki başlık) temadan bağımsızdır:
 * fotoğraf hep aynı kaldığı için yazı beyaz, okunurluk koyu şerit yerine yalnız yazı gölgesiyle sağlanır
 * (Haydigiy kararı; Müşteri Memnuniyeti brifi §1.6). Dolu yıldız sarısı da brifteki değerdir.
 */
export const PHOTO_OVERLAY_TEXT_COLOR = '#ffffff';
export const PHOTO_OVERLAY_TEXT_SHADOW = 'rgba(0, 0, 0, 0.85)';
export const PHOTO_REVIEW_STAR_COLOR = '#FDE047';
