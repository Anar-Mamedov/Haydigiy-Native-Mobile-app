import type { LegalDocumentSlug } from '@/types/legal-document.types';

/**
 * Content model for the app's bundled info texts (Hakkımızda, İşlem Rehberi) and the
 * order agreement sheets. Legal documents come from connect as Markdown instead.
 */
export type AgreementBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'subheading'; text: string }
  /** Bold label with its description below (definitions, contact rows, tables). */
  | { type: 'term'; term: string; text: string }
  /** Bullet item, optionally led by a bold phrase. */
  | { type: 'bullet'; text: string; lead?: string }
  /**
   * Reference to another page. `href` keeps the web path (e.g.
   * `/kisisel-verilerin-korunmasi`) so the content stays a faithful copy of the
   * web text; the hosting screen maps it to the app route.
   */
  | { type: 'link'; text: string; href: string };

/** "Sözleşmeler" ekranındaki bölüm: metin connect'ten gelir (dash'ten güncellenir, HMA-78). */
export type Agreement = {
  id: string;
  title: string;
  slug: LegalDocumentSlug;
};
