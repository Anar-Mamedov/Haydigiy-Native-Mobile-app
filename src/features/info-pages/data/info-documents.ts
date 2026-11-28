import { ABOUT_US } from './about-us';
import { AppOnlyInfoDocumentSlug, InfoDocument, InfoDocumentSlug } from './info-page.types';
import { TRANSACTION_GUIDE } from './transaction-guide';

/**
 * Web'deki `LegalPageLayout` sayfalarının uygulama karşılıkları. Yasal belgelerin metni connect'ten gelir
 * (dash'ten güncellenir); web sayfaları, kayıt/giriş ve Sözleşmeler ile aynı kaynaktır (HMA-78).
 * Hakkımızda ve İşlem Rehberi uygulamayla gelir.
 */
const INFO_DOCUMENTS: Record<InfoDocumentSlug, InfoDocument> = {
  hakkimizda: { kind: 'local', slug: 'hakkimizda', title: 'Hakkımızda', blocks: ABOUT_US },
  'islem-rehberi': { kind: 'local', slug: 'islem-rehberi', title: 'İşlem Rehberi', blocks: TRANSACTION_GUIDE },
  'iptal-iade-kosullari': { kind: 'legal', slug: 'iptal-iade-kosullari', title: 'Cayma, İptal ve İade Koşulları' },
  'uyelik-sozlesmesi': { kind: 'legal', slug: 'uyelik-sozlesmesi', title: 'Üyelik Sözleşmesi' },
  'cerez-politikasi': { kind: 'legal', slug: 'cerez-politikasi', title: 'Çerez Politikası' },
  'kisisel-verilerin-korunmasi': { kind: 'legal', slug: 'kisisel-verilerin-korunmasi', title: 'Kişisel Verilerin Korunması' },
  'gizlilik-politikasi': { kind: 'legal', slug: 'gizlilik-politikasi', title: 'Gizlilik Politikası' },
  'kullanim-kosullari': { kind: 'legal', slug: 'kullanim-kosullari', title: 'Kullanım Koşulları' },
  'acik-riza-metni': { kind: 'legal', slug: 'acik-riza-metni', title: 'Açık Rıza Metni' },
  'ticari-elektronik-ileti': { kind: 'legal', slug: 'ticari-elektronik-ileti', title: 'Ticari Elektronik İleti' },
};

export const INFO_DOCUMENT_SLUGS = Object.keys(INFO_DOCUMENTS) as InfoDocumentSlug[];

/** Web'de karşılığı olmayan, derin bağlantıyla açılmayan belgeler. */
export const APP_ONLY_INFO_DOCUMENT_SLUGS: readonly AppOnlyInfoDocumentSlug[] = [
  'acik-riza-metni',
  'ticari-elektronik-ileti',
];

/** Rota parametresindeki slug'a ait belgeyi döndürür; tanınmıyorsa `null`. */
export function findInfoDocument(slug: string | undefined): InfoDocument | null {
  if (!slug) return null;
  const key = slug.toLowerCase();
  return Object.prototype.hasOwnProperty.call(INFO_DOCUMENTS, key)
    ? INFO_DOCUMENTS[key as InfoDocumentSlug]
    : null;
}
