import { resolveDeepLinkPath } from '@/utils/resolve-deep-link';
import { APP_ONLY_INFO_DOCUMENT_SLUGS, findInfoDocument, INFO_DOCUMENT_SLUGS } from './info-documents';
import { FOOTER_INFO_LINKS, HELP_INFO_LINKS } from './info-page-links';
import { InfoPageSlug, STORE_PICKUP_SLUG } from './info-page.types';
import { infoPageRoute } from '../routes';

const ALL_PAGE_SLUGS: InfoPageSlug[] = [...INFO_DOCUMENT_SLUGS, STORE_PICKUP_SLUG];
const WEB_PAGE_SLUGS = ALL_PAGE_SLUGS.filter(
  (slug) => !(APP_ONLY_INFO_DOCUMENT_SLUGS as readonly string[]).includes(slug),
);

describe('info documents registry', () => {
  it.each(INFO_DOCUMENT_SLUGS)('has a titled document for %s', (slug) => {
    const document = findInfoDocument(slug);

    expect(document?.slug).toBe(slug);
    expect(document?.title.length).toBeGreaterThan(0);
    if (document?.kind === 'local') expect(document.blocks.length).toBeGreaterThan(0);
  });

  it('serves every legal document from connect so dash edits reach the app (HMA-78)', () => {
    const legal = INFO_DOCUMENT_SLUGS.filter((slug) => findInfoDocument(slug)?.kind === 'legal');

    expect(legal.sort()).toEqual(
      [
        'acik-riza-metni',
        'cerez-politikasi',
        'gizlilik-politikasi',
        'iptal-iade-kosullari',
        'kisisel-verilerin-korunmasi',
        'kullanim-kosullari',
        'ticari-elektronik-ileti',
        'uyelik-sozlesmesi',
      ].sort(),
    );
    expect(findInfoDocument('hakkimizda')?.kind).toBe('local');
  });

  it('finds documents regardless of letter case', () => {
    expect(findInfoDocument('HAKKIMIZDA')?.title).toBe('Hakkımızda');
  });

  it('returns null for unknown, empty or prototype slugs', () => {
    expect(findInfoDocument(undefined)).toBeNull();
    expect(findInfoDocument('')).toBeNull();
    expect(findInfoDocument('kariyer')).toBeNull();
    expect(findInfoDocument('constructor')).toBeNull();
    expect(findInfoDocument('__proto__')).toBeNull();
  });

  it('keeps a single disclosure page so login and register cannot drift apart (HMA-77)', () => {
    // Giriş ve kayıt Aydınlatma Metni için yalnız /bilgi/kisisel-verilerin-korunmasi sayfasını açar
    expect(findInfoDocument('aydinlatma-metni')).toBeNull();
  });

  it('serves the register consent texts as app-only pages', () => {
    // Web bu iki metni kayıt formunda pencerede gösteriyor; ayrı bir web yolu yok.
    expect(findInfoDocument('acik-riza-metni')?.title).toBe('Açık Rıza Metni');
    expect(findInfoDocument('ticari-elektronik-ileti')?.title).toBe('Ticari Elektronik İleti');
    expect(WEB_PAGE_SLUGS).not.toContain('acik-riza-metni');
    expect(WEB_PAGE_SLUGS).not.toContain('ticari-elektronik-ileti');
  });

  it('serves the privacy policy as a web page (HF-64)', () => {
    expect(findInfoDocument('gizlilik-politikasi')?.title).toBe('Gizlilik Politikası');
    expect(WEB_PAGE_SLUGS).toContain('gizlilik-politikasi');
  });

  it.each(WEB_PAGE_SLUGS)(
    'opens the web /%s link on the same app route the in-app links use',
    (slug) => {
      // Derin bağlantı eşlemesi ile uygulama içi bağlantılar aynı rotaya gitmeli.
      expect(resolveDeepLinkPath(`https://haydigiy.com/${slug}`)).toBe(infoPageRoute(slug));
    },
  );

  it('only links to pages that exist', () => {
    const known = new Set<string>(ALL_PAGE_SLUGS);

    [...FOOTER_INFO_LINKS, ...HELP_INFO_LINKS].forEach((link) => {
      expect(known.has(link.slug)).toBe(true);
    });
  });

  it('points every in-text link of the bundled pages at a page the app can open', () => {
    INFO_DOCUMENT_SLUGS.forEach((slug) => {
      const document = findInfoDocument(slug);
      if (document?.kind !== 'local') return;
      document.blocks.forEach((block) => {
        if (block.type !== 'link') return;
        expect(resolveDeepLinkPath(block.href)).not.toBe('/');
      });
    });
  });
});
