import { fireEvent, screen } from '@testing-library/react-native';
import { getLegalDocumentDto } from '@/services/legal-document.service';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { InfoDocumentScreen } from './info-document-screen';

jest.mock('@/services/legal-document.service', () => ({
  getLegalDocumentDto: jest.fn(),
}));

const mockPush = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();
const mockCanGoBack = jest.fn().mockReturnValue(true);

jest.mock('expo-router', () => ({
  useRouter: () => ({
    back: mockBack,
    canGoBack: mockCanGoBack,
    push: mockPush,
    replace: mockReplace,
  }),
  router: {
    push: (...args: unknown[]) => mockPush(...args),
  },
}));

jest.mock('@/features/promotions/components/top-banner', () => ({
  TopBanner: () => null,
}));

const mockMissingResourceRedirect = jest.fn();
jest.mock('@/features/seo-redirect/components/missing-resource-redirect', () => ({
  MissingResourceRedirect: (props: { webPath: string }) => {
    mockMissingResourceRedirect(props);
    return null;
  },
}));

describe('InfoDocumentScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCanGoBack.mockReturnValue(true);
  });

  it.each(['light', 'dark'] as const)('renders the about page title and text in the %s theme', (theme) => {
    renderWithTamagui(<InfoDocumentScreen slug="hakkimizda" />, theme);

    expect(screen.getByText('Hakkımızda')).toBeTruthy();
    expect(screen.getByText(/binlerce ürünümüzle/)).toBeTruthy();
  });

  it('renders the bundled transaction guide', () => {
    renderWithTamagui(<InfoDocumentScreen slug="islem-rehberi" />);

    expect(screen.getByText('İşlem Rehberi')).toBeTruthy();
    expect(screen.getAllByText(/I\. Teknik Adımlar/).length).toBeGreaterThan(0);
  });

  it.each(['light', 'dark'] as const)(
    'renders a legal document from connect with its title, text and update date in the %s theme (HMA-78)',
    async (theme) => {
      jest.mocked(getLegalDocumentDto).mockResolvedValue({
        slug: 'uyelik-sozlesmesi',
        title: 'Üyelik Sözleşmesi (güncel)',
        content: '## TARAFLAR\n\nİşbu sözleşme **Şirket** ile üye arasında akdedilmiştir.\n',
        version: 2,
        published_at: '2026-12-01T10:00:00+03:00',
      });
      renderWithTamagui(<InfoDocumentScreen slug="uyelik-sozlesmesi" />, theme);

      // Belge gelene kadar yedek başlık
      expect(screen.getByText('Üyelik Sözleşmesi')).toBeTruthy();
      expect(await screen.findByText('Üyelik Sözleşmesi (güncel)')).toBeTruthy();
      expect(screen.getByText('TARAFLAR')).toBeTruthy();
      expect(screen.getByText('Son güncelleme: 01.12.2026')).toBeTruthy();
      expect(getLegalDocumentDto).toHaveBeenCalledWith('uyelik-sozlesmesi');
    },
  );

  it('keeps straight quotes in legal texts as the web shows them', async () => {
    jest.mocked(getLegalDocumentDto).mockResolvedValue({
      slug: 'kullanim-kosullari',
      title: 'Kullanım Koşulları',
      content: 'Limited Şirketi ("Şirket" olarak anılacaktır)...\n',
      version: 1,
      published_at: null,
    });
    renderWithTamagui(<InfoDocumentScreen slug="kullanim-kosullari" />);

    expect(await screen.findByText('Limited Şirketi ("Şirket" olarak anılacaktır)...')).toBeTruthy();
    expect(screen.queryByText(/Son güncelleme/)).toBeNull();
  });

  it('opens an in-text link of a legal document on the app route of the referenced page', async () => {
    jest.mocked(getLegalDocumentDto).mockResolvedValue({
      slug: 'gizlilik-politikasi',
      title: 'Gizlilik Politikası',
      content: 'Ayrıntılar [Çerez Politikası](/cerez-politikasi)’nda.\n',
      version: 1,
      published_at: null,
    });
    renderWithTamagui(<InfoDocumentScreen slug="gizlilik-politikasi" />);

    fireEvent.press(await screen.findByText('Çerez Politikası'));

    expect(mockPush).toHaveBeenCalledWith('/bilgi/cerez-politikasi');
  });

  it('shows a retryable error when the legal document cannot be loaded', async () => {
    jest.mocked(getLegalDocumentDto).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({
      slug: 'iptal-iade-kosullari',
      title: 'Cayma, İptal ve İade Koşulları',
      content: 'Cayma hakkı aşağıdaki hallerde kullanılamaz:\n',
      version: 1,
      published_at: null,
    });
    renderWithTamagui(<InfoDocumentScreen slug="iptal-iade-kosullari" />);

    fireEvent.press(await screen.findByText('Tekrar dene'));

    expect(await screen.findByText('Cayma hakkı aşağıdaki hallerde kullanılamaz:')).toBeTruthy();
    expect(getLegalDocumentDto).toHaveBeenCalledTimes(2);
  });

  it('opens an in-text link on the app route of the referenced page', () => {
    renderWithTamagui(<InfoDocumentScreen slug="islem-rehberi" />);

    fireEvent.press(screen.getByRole('link', { name: 'Kişisel Verilerin Korunması' }));

    expect(mockPush).toHaveBeenCalledWith('/bilgi/kisisel-verilerin-korunmasi');
  });

  it('resolves the SEO redirect of an unknown page from its web address', () => {
    renderWithTamagui(<InfoDocumentScreen slug="kariyer" />);

    expect(mockMissingResourceRedirect).toHaveBeenCalledWith({ webPath: '/kariyer' });
  });

  it('goes back, or home when opened directly from a link', () => {
    renderWithTamagui(<InfoDocumentScreen slug="hakkimizda" />);

    fireEvent.press(screen.getByLabelText('Geri dön'));
    expect(mockBack).toHaveBeenCalled();

    mockCanGoBack.mockReturnValue(false);
    fireEvent.press(screen.getByLabelText('Geri dön'));
    expect(mockReplace).toHaveBeenCalledWith('/');
  });
});
