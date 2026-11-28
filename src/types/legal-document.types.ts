/**
 * Yasal belgeler connect'ten gelir (veritabanı, dash'ten düzenlenir; HMA-78). Slug web yoluyla ve
 * /bilgi/{slug} ile aynıdır; web `LegalDocumentSlug` ile birebir.
 */
export type LegalDocumentSlug =
  | 'kisisel-verilerin-korunmasi'
  | 'gizlilik-politikasi'
  | 'acik-riza-metni'
  | 'ticari-elektronik-ileti'
  | 'uyelik-sozlesmesi'
  | 'kullanim-kosullari'
  | 'cerez-politikasi'
  | 'cerceve-sozlesme'
  | 'iptal-iade-kosullari';

export type LegalDocument = {
  slug: string;
  title: string;
  /** Markdown */
  content: string;
  version: number;
  /** "Son güncelleme"; ilk yüklenen bazı belgelerde boş */
  publishedAt: string | null;
};
