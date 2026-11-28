import type { LegalDocumentDto } from '@/services/legal-document.service';
import type { LegalDocument } from '@/types/legal-document.types';

export function mapLegalDocument(dto: LegalDocumentDto): LegalDocument {
  return {
    slug: dto.slug,
    title: dto.title,
    content: dto.content,
    version: dto.version,
    publishedAt: dto.published_at ?? null,
  };
}
