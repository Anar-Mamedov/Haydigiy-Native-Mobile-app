import { Agreement } from './agreement.types';

/**
 * The five legal texts shown on the "Sözleşmeler" screen, in the web order. Texts come from connect (edited in
 * dash), the same documents the web pages, login and register show (HMA-78).
 */
export const AGREEMENTS: Agreement[] = [
  { id: 'cookie-policy', title: 'Çerez Politikası', slug: 'cerez-politikasi' },
  { id: 'privacy-policy', title: 'Gizlilik Politikası', slug: 'gizlilik-politikasi' },
  { id: 'terms', title: 'Kullanım Koşulları', slug: 'kullanim-kosullari' },
  { id: 'cookie-frame', title: 'Çerçeve Sözleşme', slug: 'cerceve-sozlesme' },
  { id: 'disclosure', title: 'Aydınlatma Metni', slug: 'kisisel-verilerin-korunmasi' },
];
