import { type Href, useRouter } from 'expo-router';
import { AppScreen, ScreenHeader } from '@/components/ui';
import { SectionCard } from '@/components/ui/section-card';
import { AgreementContent } from '@/features/agreements/components/agreement-content';
import { useLegalDocumentQuery } from '@/features/legal-documents/api/legal-document.queries';
import { LegalDocumentContent } from '@/features/legal-documents/components/legal-document-content';
import { MissingResourceRedirect } from '@/features/seo-redirect/components/missing-resource-redirect';
import { handleLinkPress } from '@/utils/link-handler';
import { findInfoDocument } from '../data/info-documents';
import type { LegalInfoDocument, LocalInfoDocument } from '../data/info-page.types';

type InfoDocumentScreenProps = {
  slug: string | undefined;
};

const HOME_ROUTE = '/' as Href;

/**
 * Hakkımızda, İşlem Rehberi, İptal-İade Koşulları ve sözleşme metinleri gibi bilgi sayfaları (web
 * `LegalPageLayout`). Yasal belgeler connect'ten gelir (dash'ten güncellenir); Hakkımızda ve İşlem Rehberi
 * uygulamayla gelir. Tanınmayan slug için web yolunun (`/{slug}`) SEO yönlendirmesi sorulur; yoksa 404 ekranına
 * gidilir. Metin içi bağlantılar web yolunu taşır ve banner bağlantılarıyla aynı eşlemeden geçer.
 */
export function InfoDocumentScreen({ slug }: InfoDocumentScreenProps) {
  const router = useRouter();
  const document = findInfoDocument(slug);

  if (!document) {
    return <MissingResourceRedirect webPath={slug ? `/${slug}` : ''} />;
  }

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(HOME_ROUTE);
    }
  };

  return document.kind === 'legal' ? (
    <LegalInfoDocumentView document={document} onBack={handleBack} />
  ) : (
    <LocalInfoDocumentView document={document} onBack={handleBack} />
  );
}

type ViewProps<T> = { document: T; onBack: () => void };

function LocalInfoDocumentView({ document, onBack }: ViewProps<LocalInfoDocument>) {
  return (
    <AppScreen header={<ScreenHeader onBack={onBack} title={document.title} />}>
      <SectionCard>
        <AgreementContent blocks={document.blocks} onLinkPress={handleLinkPress} />
      </SectionCard>
    </AppScreen>
  );
}

function LegalInfoDocumentView({ document, onBack }: ViewProps<LegalInfoDocument>) {
  // Başlık, gövdeyle aynı sorgudan; yüklenene kadar yedek başlık
  const { data } = useLegalDocumentQuery(document.slug);

  return (
    <AppScreen header={<ScreenHeader onBack={onBack} title={data?.title ?? document.title} />}>
      <SectionCard>
        <LegalDocumentContent onLinkPress={handleLinkPress} slug={document.slug} />
      </SectionCard>
    </AppScreen>
  );
}
