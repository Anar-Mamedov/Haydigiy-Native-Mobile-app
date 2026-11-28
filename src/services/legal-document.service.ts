import { apiClient } from '@/lib/axios';
import type { LegalDocumentSlug } from '@/types/legal-document.types';

export interface LegalDocumentDto {
  slug: string;
  title: string;
  content: string;
  version: number;
  published_at: string | null;
}

interface LegalDocumentResponseDto {
  data?: LegalDocumentDto;
}

/** Yayındaki yasal belge (`GET /legal-documents/{slug}`); bulunamazsa istek hata verir. */
export async function getLegalDocumentDto(slug: LegalDocumentSlug): Promise<LegalDocumentDto> {
  const response = await apiClient.get<LegalDocumentResponseDto>(`/legal-documents/${slug}`);
  const document = response.data?.data;
  if (!document || typeof document.content !== 'string') {
    throw new Error(`Legal document "${slug}" has no published content`);
  }
  return document;
}
