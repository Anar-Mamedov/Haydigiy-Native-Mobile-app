import type { LegalDocumentSlug } from '@/types/legal-document.types';

/** Yasal belge sorgu anahtarları. */
export const legalDocumentKeys = {
  all: ['legal-documents'] as const,
  detail: (slug: LegalDocumentSlug) => [...legalDocumentKeys.all, slug] as const,
};
