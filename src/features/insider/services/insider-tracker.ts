/* eslint-disable @typescript-eslint/no-require-imports */
import { NativeModules, Platform } from 'react-native';
import { isInsiderNativeSdkAvailable } from './insider-client';
import {
  InsiderIdentifierConstructor,
  InsiderProductSdk,
  InsiderSdk,
  InsiderUserSdk,
} from '../types/insider.types';
import {
  InsiderProductInput,
  getInsiderProductMatchKeys,
  isValidInsiderProductInput,
} from '../utils/insider-product.mapper';
import {
  RecommendationAttributionStore,
  recommendationAttributionStore,
} from './insider-recommendation-attribution';
import {
  InsiderIdentityChangeGate,
  insiderIdentityChangeGate,
} from './insider-identity-change-gate';
import { User } from '@/types/auth.types';
import {
  hasInsiderIdentifierChanged,
  toInsiderIdentifierValue,
  toInsiderUserIdentity,
} from '../utils/insider-identity';
import { INSIDER_LANGUAGE, INSIDER_LOCALE } from '../utils/insider-locale';
import { toInsiderBirthday } from '../utils/insider-birthday';

/**
 * Custom event tetiklendiğinde Insider'ın beklediği ad: yalnızca küçük Latin
 * harfleri ve alt çizgi ("yorum_yapıldı" SDK tarafından reddedilir).
 */
export const REVIEW_SUBMITTED_EVENT = 'yorum_yapildi';
export const USER_LOGIN_EVENT = 'user_login';
export const USER_LOGOUT_EVENT = 'user_logout';

export interface ReviewSubmittedInput {
  productId: string;
  rating: number;
}

/**
 * Giriş yöntemi: `password` = şifre ile giriş, `otp` = sms/e-posta kodu,
 * `register` = kayıt akışının sonunda otomatik açılan oturum.
 */
export type InsiderLoginMethod = 'password' | 'otp' | 'register';

/**
 * Duyuru Tercihlerim'deki kampanya izinleri. `whatsapp` `null` ise backend o tercihi
 * tanımıyordur; bilinmeyen izin Insider'a yazılmaz.
 */
export interface InsiderNotificationOptins {
  email: boolean;
  sms: boolean;
  whatsapp: boolean | null;
}

/** `user` = kullanıcının kendi çıkışı, `session_expired` = oturumun süresinin dolması. */
export type InsiderLogoutReason = 'user' | 'session_expired';

/**
 * Domain-facing Insider analytics API. Screens and data hooks call these
 * methods with plain snapshots; SDK loading, product-object construction and
 * error isolation stay behind this boundary.
 */
export interface InsiderTracker {
  trackHomePageView(): void;
  trackListingPageView(taxonomy: string[]): void;
  trackProductDetailView(product: InsiderProductInput): void;
  trackCartView(items: InsiderProductInput[]): void;
  trackWishlistView(items: InsiderProductInput[]): void;
  trackAddToCart(product: InsiderProductInput): void;
  trackRemoveFromCart(productId: string): void;
  trackCartCleared(): void;
  trackAddToWishlist(product: InsiderProductInput): void;
  trackRemoveFromWishlist(productId: string): void;
  trackPurchase(saleId: string, items: InsiderProductInput[]): void;
  trackSignUp(): void;
  trackUserLogin(method?: InsiderLoginMethod): void;
  trackUserLogout(reason: InsiderLogoutReason): void;
  trackReviewSubmitted(input: ReviewSubmittedInput): void;
  /**
   * Smart Recommender tıklaması. Aynı oturumda ürün için bu çağrı yapılmadan
   * sepete ekleme ve satın alma istatistikleri panele öneriye bağlanmaz.
   */
  trackRecommendationClick(recommendationId: number, product: InsiderProductInput): void;
  /**
   * Öneri tıklama hafızasını kalıcı kopyadan geri yükler. Uygulama açılışında bir kez
   * çağrılmalı; 3D Secure sırasında süreç öldürülürse satın alma eventi aksi halde
   * tıklamayla eşleşemez.
   */
  restoreRecommendationAttribution(): Promise<void>;
  /**
   * Kullanıcıyı kimlikleriyle (uuid + e-posta + telefon) Insider'a tanıtır ve
   * attribute'larını yazar.
   *
   * Oturum açmada ve uygulama açılışında oturumun geri yüklenmesinde çağrılır.
   * Profil ekranından yapılan e-posta/telefon değişikliğinde çağrılMAZ; bkz.
   * `refreshUserAttributes`. Değişikliğin ardından bekleme penceresi açıkken
   * (bkz. `markIdentityChangeIfNeeded`) e-posta ve telefonu geri tutar ve kimliği
   * yalnızca CRM id ile bildirir.
   */
  identifyUser(user: User): void;
  /**
   * Profil güncellemesinden sonra yalnızca attribute'ları (ad, soyad, doğum tarihi, dil) tazeler;
   * identifier'lara DOKUNMAZ.
   *
   * E-posta ve telefon Insider'da identifier'dır. Kullanıcı bunları değiştirdiğinde
   * yeni değeri cihazdan doğrudan bildirmek Insider'ın kullanıcıyı farklı biri sayıp
   * IKINCI bir profil açmasına yol açar; geçmiş davranış verisi ve attribute'lar eski
   * profilde kalır. Doğru yol, mevcut profildeki identifier'ı yenisiyle DEĞİŞTİREN
   * Update Identifiers API'sidir ve o çağrıyı backend yapar (istek tokenı yalnızca
   * sunucuda durur). Cihaz yeni kimliği ancak değişiklik uygulandıktan sonra — bir
   * sonraki açılışta, `useInsiderIdentityRestore` üzerinden — öğrenir.
   *
   * O ana kadar cihazın SDK kimliği eski değeri taşımaya devam eder; Insider eski
   * identifier'ı "pasif" olarak sakladığı ve o değerle gelen isteği yine aynı profile
   * çözdüğü için oturumun geri kalanındaki eventler doğru profile düşer.
   *
   * @see https://academy.insiderone.com/docs/update-identifiers-api
   */
  refreshUserAttributes(user: User): void;
  /**
   * Kaydedilen profil Insider'ın gördüğü e-posta ya da telefonu değiştirdiyse bekleme
   * penceresini açar; SDK'ya hiçbir şey göndermez.
   *
   * Pencere, backend'in Update Identifiers isteğinin en kötü ömrü kadar açık kalır.
   * Bu sürede uygulama yeniden açılır ya da kullanıcı tekrar giriş yaparsa
   * `identifyUser` yeni değeri göndermez; bkz. `InsiderIdentityChangeGate`.
   */
  markIdentityChangeIfNeeded(previous: User | null, next: User): void;
  /**
   * Duyuru Tercihlerim'deki izinleri aktif Insider profiline `email_optin`, `sms_optin` ve
   * `whatsapp_optin` olarak yazar. Attribute'tur; identifier'lara dokunmaz.
   */
  setNotificationOptins(optins: InsiderNotificationOptins): void;
  /**
   * Dil/locale attribute'unu oturum durumundan bağımsız tanımlar. Smart Recommender
   * ön koşulu olduğu için misafir ziyaretçilerde de tanımlı olmalı.
   */
  applyDefaultLocale(): void;
  clearUser(): void;
}

interface InsiderTrackerDependencies {
  isNativeSdkAvailable: () => boolean;
  loadSdk: () => InsiderSdk;
  loadIdentifierConstructor: () => InsiderIdentifierConstructor;
  onError: (message: string, error: unknown) => void;
  /** Tek satırlık, PII taşımayan teşhis günlüğü; cihazda zincir doğrulanabilsin diye. */
  onDiagnostic: (message: string) => void;
  recommendationAttribution: RecommendationAttributionStore;
  identityChangeGate: InsiderIdentityChangeGate;
}

const defaultDependencies: InsiderTrackerDependencies = {
  isNativeSdkAvailable: () => isInsiderNativeSdkAvailable(Platform.OS, NativeModules),
  loadSdk: () => require('react-native-insider').default as InsiderSdk,
  loadIdentifierConstructor: () =>
    require('react-native-insider/src/InsiderIdentifier').default as InsiderIdentifierConstructor,
  onError: (message, error) => console.warn(message, error),
  onDiagnostic: (message) => console.info(message),
  recommendationAttribution: recommendationAttributionStore,
  identityChangeGate: insiderIdentityChangeGate,
};

export function createInsiderTracker(
  dependencies: InsiderTrackerDependencies = defaultDependencies,
): InsiderTracker {
  let sdk: InsiderSdk | null = null;

  const getSdk = (): InsiderSdk | null => {
    if (sdk) return sdk;
    if (!dependencies.isNativeSdkAvailable()) return null;
    sdk = dependencies.loadSdk();
    return sdk;
  };

  /**
   * Analytics asla uygulama akışını kırmamalı: SDK yoksa sessiz no-op, hata
   * durumunda logla ve devam et.
   */
  const run = (label: string, action: (activeSdk: InsiderSdk) => void): boolean => {
    try {
      const activeSdk = getSdk();
      if (!activeSdk) return false;
      action(activeSdk);
      return true;
    } catch (error) {
      dependencies.onError(`[Insider] ${label} gönderilemedi.`, error);
      return false;
    }
  };

  /**
   * Ürün daha önce bir öneri sliderından tıklandıysa event'i **tıklamadaki** kimlikle
   * gönderir. Insider, Add to Cart ve Revenue istatistiklerini yalnızca kimlik
   * eşleştiğinde öneri kampanyasına bağlar; feed `item_id` ile backend ürün kimliği
   * ayrışırsa event panele hiç düşmez.
   */
  const withRecommendationId = (input: InsiderProductInput): InsiderProductInput => {
    const click = dependencies.recommendationAttribution.resolve(
      getInsiderProductMatchKeys(input),
    );
    if (!click || click.productId === input.id) return input;

    dependencies.onDiagnostic(
      `[Insider] öneri eşleşmesi · kampanya=${click.recommendationId} · ` +
        `kimlik ${input.id} → ${click.productId}`,
    );
    return { ...input, id: click.productId };
  };

  /**
   * Kimlik TAŞIMAYAN profil alanları. Bunlar Insider'da attribute'tur: o an aktif olan
   * profile yazılır, yeni profil açtırmaz. E-posta ve telefon bu listeye GİRMEZ —
   * onlar identifier'dır ve yalnızca `identifyUser` üzerinden, kimliğin güncel olduğu
   * bilinen anlarda gönderilir.
   */
  const applyProfileAttributes = (currentUser: InsiderUserSdk, user: User): void => {
    if (user.name) currentUser.setName(user.name);
    if (user.surname) currentUser.setSurname(user.surname);
    const birthday = toInsiderBirthday(user.birthDate);
    if (birthday) currentUser.setBirthday(birthday);
    currentUser.setLanguage(INSIDER_LANGUAGE);
    currentUser.setLocale(INSIDER_LOCALE);
  };

  const buildProduct = (
    activeSdk: InsiderSdk,
    input: InsiderProductInput,
  ): InsiderProductSdk => {
    const product = activeSdk.createNewProduct(
      input.id,
      input.name,
      input.taxonomy,
      input.imageUrl,
      input.price,
      input.currency,
    );
    if (typeof input.salePrice === 'number') product.setSalePrice(input.salePrice);
    if (typeof input.quantity === 'number' && input.quantity > 0) {
      product.setQuantity(input.quantity);
    }
    if (typeof input.stock === 'number' && input.stock >= 0) product.setStock(input.stock);
    if (input.size) product.setSize(input.size);
    if (input.color) product.setColor(input.color);
    if (input.brand) product.setBrand(input.brand);
    if (input.productUrl) product.setProductURL(input.productUrl);
    return product;
  };

  const buildValidProducts = (
    activeSdk: InsiderSdk,
    items: InsiderProductInput[],
  ): InsiderProductSdk[] =>
    items
      .filter(isValidInsiderProductInput)
      .map((item) => buildProduct(activeSdk, item));

  return {
    trackHomePageView() {
      run('ana sayfa ziyareti', (activeSdk) => {
        activeSdk.visitHomePage();
      });
    },

    trackListingPageView(taxonomy) {
      const cleaned = taxonomy.map((entry) => entry.trim()).filter(Boolean);
      if (cleaned.length === 0) return;
      run('kategori görüntüleme', (activeSdk) => {
        activeSdk.visitListingPage(cleaned);
      });
    },

    trackProductDetailView(product) {
      if (!isValidInsiderProductInput(product)) return;
      run('ürün detay görüntüleme', (activeSdk) => {
        activeSdk.visitProductDetailPage(buildProduct(activeSdk, product));
      });
    },

    trackCartView(items) {
      run('sepet görüntüleme', (activeSdk) => {
        const products = buildValidProducts(activeSdk, items);
        if (products.length === 0) return;
        activeSdk.visitCartPage(products);
      });
    },

    trackWishlistView(items) {
      run('favori listesi görüntüleme', (activeSdk) => {
        const products = buildValidProducts(activeSdk, items);
        if (products.length === 0) return;
        activeSdk.visitWishlistPage(products);
      });
    },

    trackAddToCart(product) {
      if (!isValidInsiderProductInput(product)) return;
      const attributed = withRecommendationId(product);
      run('sepete ekleme', (activeSdk) => {
        activeSdk.itemAddedToCart(buildProduct(activeSdk, attributed));
      });
    },

    trackRemoveFromCart(productId) {
      if (!productId.trim()) return;
      run('sepetten çıkarma', (activeSdk) => {
        activeSdk.itemRemovedFromCart(productId);
      });
    },

    trackCartCleared() {
      run('sepet temizleme', (activeSdk) => {
        activeSdk.cartCleared();
      });
    },

    trackAddToWishlist(product) {
      if (!isValidInsiderProductInput(product)) return;
      run('favoriye ekleme', (activeSdk) => {
        activeSdk.itemAddedToWishlist(buildProduct(activeSdk, product));
      });
    },

    trackRemoveFromWishlist(productId) {
      if (!productId.trim()) return;
      run('favoriden çıkarma', (activeSdk) => {
        activeSdk.itemRemovedFromWishlist(productId);
      });
    },

    trackPurchase(saleId, items) {
      if (!saleId.trim()) return;
      const attributed = items.filter(isValidInsiderProductInput).map(withRecommendationId);
      run('satın alma', (activeSdk) => {
        attributed.forEach((item) => {
          activeSdk.itemPurchased(saleId, buildProduct(activeSdk, item));
        });
      });
    },

    trackSignUp() {
      run('kayıt olma', (activeSdk) => {
        activeSdk.signUpConfirmation();
      });
    },

    /**
     * `identifyUser` çağrıldıktan sonra tetiklenmeli; event o anda tanımlı olan
     * profile yazılır. `logged_in` Insider'ın segmentasyon için istediği boolean.
     */
    trackUserLogin(method) {
      run('giriş eventi', (activeSdk) => {
        const event = activeSdk
          .tagEvent(USER_LOGIN_EVENT)
          .addParameterWithBoolean('logged_in', true);
        // Yöntem bilinmiyorsa parametreyi hiç göndermiyoruz; uydurma değer segmenti bozar.
        if (method) event.addParameterWithString('login_method', method);
        event.build();
      });
    },

    /**
     * `clearUser` çağrılmadan ÖNCE tetiklenmeli; aksi halde kullanıcı çoktan
     * anonimleşmiş olur ve event kimliksiz profile düşer.
     */
    trackUserLogout(reason) {
      run('çıkış eventi', (activeSdk) => {
        activeSdk
          .tagEvent(USER_LOGOUT_EVENT)
          .addParameterWithBoolean('logged_in', false)
          .addParameterWithString('logout_reason', reason)
          .build();
      });
    },

    trackReviewSubmitted(input) {
      if (!input.productId.trim()) return;
      run('yorum yapıldı', (activeSdk) => {
        activeSdk
          .tagEvent(REVIEW_SUBMITTED_EVENT)
          .addParameterWithString('product_id', input.productId)
          .addParameterWithInt('rating', Math.round(input.rating))
          .build();
      });
    },

    trackRecommendationClick(recommendationId, product) {
      // Sessiz düşen tıklama, o ürünün sepete ekleme ve gelir istatistiğini de
      // götürür; bu yüzden atlanan çağrı log'a yazılır.
      if (!isValidInsiderProductInput(product)) {
        dependencies.onDiagnostic(
          `[Insider] öneri tıklaması atlandı (eksik ürün alanı) · kampanya=${recommendationId} · ` +
            `kimlik=${product.id || '-'}`,
        );
        return;
      }

      const sent = run('öneri tıklaması', (activeSdk) => {
        activeSdk.clickSmartRecommendationProduct(recommendationId, buildProduct(activeSdk, product));
      });
      if (!sent) return;

      // Kimliği ancak tıklama gerçekten gittiyse hatırla; aksi halde sonraki
      // sepete ekleme olmayan bir tıklamaya bağlanmış gibi görünürdü.
      dependencies.recommendationAttribution.remember({
        matchKeys: getInsiderProductMatchKeys(product),
        productId: product.id,
        recommendationId,
      });
      dependencies.onDiagnostic(
        `[Insider] öneri tıklaması gönderildi · kampanya=${recommendationId} · kimlik=${product.id}`,
      );
    },

    restoreRecommendationAttribution() {
      return dependencies.recommendationAttribution.restore();
    },

    applyDefaultLocale() {
      run('dil/locale tanımlama', (activeSdk) => {
        const currentUser = activeSdk.getCurrentUser();
        if (!currentUser) return;
        currentUser.setLanguage(INSIDER_LANGUAGE);
        currentUser.setLocale(INSIDER_LOCALE);
      });
    },

    identifyUser(user) {
      run('kullanıcı bilgisi güncelleme', (activeSdk) => {
        const currentUser = activeSdk.getCurrentUser();
        if (!currentUser) return;

        const identity = toInsiderUserIdentity(user);
        const { userId } = identity;

        // Kullanıcı e-postasını/telefonunu az önce değiştirdiyse yeni değer buradan
        // GÖNDERİLMEZ: backend'in Update Identifiers isteği henüz uygulanmamış olabilir ve
        // Insider yeni değeri ilk kez cihazdan görürse ikinci bir profil açar. Profil bu
        // sürede CRM kimliğiyle çözülür; yeni değer pencere kapandıktan sonraki ilk
        // girişte ya da açılışta gider.
        const isIdentityChangePending =
          userId !== null && dependencies.identityChangeGate.isPending(userId);
        const email = isIdentityChangePending ? null : identity.email;
        const phone = isIdentityChangePending ? null : identity.phone;
        if (isIdentityChangePending) {
          dependencies.onDiagnostic(
            '[Insider] kimlik değişikliği işleniyor · e-posta/telefon geri tutuldu',
          );
        }

        // Sıra kritik: attribute'lar o an aktif olan Insider profiline yazılır.
        // Kimlik önce bildirilmezse isim/e-posta/telefon hâlâ anonim (ya da
        // cihazda daha önce tanıtılmış başka bir) profile düşer.
        if (userId || email || phone) {
          const IdentifierConstructor = dependencies.loadIdentifierConstructor();
          const identifiers = new IdentifierConstructor();
          if (userId) identifiers.addUserID(userId);
          if (email) identifiers.addEmail(email);
          if (phone) identifiers.addPhoneNumber(phone);
          currentUser.login(identifiers);
        }

        applyProfileAttributes(currentUser, user);
        if (email) currentUser.setEmail(email);
        if (phone) currentUser.setPhoneNumber(phone);
      });
    },

    refreshUserAttributes(user) {
      run('kullanıcı attribute tazeleme', (activeSdk) => {
        const currentUser = activeSdk.getCurrentUser();
        if (!currentUser) return;

        // Bilerek yalnızca attribute: `login()`, `setEmail()` ve `setPhoneNumber()`
        // buradan ASLA çağrılmaz. Profil kaydedildiği anda yeni identifier'ı cihazdan
        // göndermek, backend'in Update Identifiers isteğiyle yarışır ve genelde onu
        // geçer; Insider da yeni değeri ilk kez gördüğü için ikinci bir profil açar.
        applyProfileAttributes(currentUser, user);
      });
    },

    markIdentityChangeIfNeeded(previous, next) {
      // SDK'ya dokunmadığı için `run` dışında; yine de analytics profil kaydını
      // bozmamalı.
      try {
        if (!hasInsiderIdentifierChanged(previous, next)) return;

        const userId = toInsiderIdentifierValue(next.id);
        if (userId) dependencies.identityChangeGate.markPending(userId);
      } catch (error) {
        dependencies.onError('[Insider] kimlik değişikliği işaretlenemedi.', error);
      }
    },

    setNotificationOptins({ email, sms, whatsapp }) {
      run('bildirim izinleri güncelleme', (activeSdk) => {
        const currentUser = activeSdk.getCurrentUser();
        if (!currentUser) return;
        currentUser.setEmailOptin(email);
        currentUser.setSMSOptin(sms);
        if (whatsapp !== null) currentUser.setWhatsappOptin(whatsapp);
      });
    },

    clearUser() {
      run('oturum kapatma', (activeSdk) => {
        activeSdk.getCurrentUser()?.logout();
      });
    },
  };
}

export const insiderTracker = createInsiderTracker();
