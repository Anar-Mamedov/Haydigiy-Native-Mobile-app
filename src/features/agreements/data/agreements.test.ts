import { AUTH_LEGAL_DOCUMENTS } from '@/features/auth/constants/auth-legal-documents';
import { AGREEMENTS } from './agreements';

describe('AGREEMENTS', () => {
  it.each([
    ['privacy-policy', AUTH_LEGAL_DOCUMENTS.privacyPolicy],
    ['disclosure', AUTH_LEGAL_DOCUMENTS.disclosure],
  ] as const)(
    'shows the same document as the login/register screens in the “%s” section (HMA-77)',
    (id, slug) => {
      // Sözleşmeler'deki metin, giriş/kayıt ekranlarının açtığı belgeyle aynı olmalı
      expect(AGREEMENTS.find((agreement) => agreement.id === id)?.slug).toBe(slug);
    },
  );

  it('lists every document once', () => {
    const slugs = AGREEMENTS.map((agreement) => agreement.slug);

    expect(new Set(slugs).size).toBe(AGREEMENTS.length);
  });
});
