import { useQuery } from '@tanstack/react-query';
import { getLegalDocumentDto } from '@/services/legal-document.service';
import type { LegalDocument, LegalDocumentSlug } from '@/types/legal-document.types';
import { legalDocumentKeys } from './legal-document.keys';
import { mapLegalDocument } from './legal-document.mapper';

/** Dash'ten yapılan değişiklik en geç bu süre sonra yeniden istenir. */
const LEGAL_DOCUMENT_STALE_TIME = 5 * 60 * 1000;

/** Yayındaki yasal belge (KVKK Aydınlatma Metni, Gizlilik Politikası…). Başlık ve gövde aynı sorguyu paylaşır. */
export function useLegalDocumentQuery(slug: LegalDocumentSlug, enabled = true) {
  return useQuery<LegalDocument>({
    queryKey: legalDocumentKeys.detail(slug),
    enabled,
    staleTime: LEGAL_DOCUMENT_STALE_TIME,
    queryFn: async () => mapLegalDocument(await getLegalDocumentDto(slug)),
  });
}
