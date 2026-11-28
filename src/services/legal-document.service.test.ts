import { apiClient } from '@/lib/axios';
import { getLegalDocumentDto } from './legal-document.service';

jest.mock('@/lib/axios', () => ({
  apiClient: { get: jest.fn() },
}));

const mockGet = apiClient.get as jest.Mock;

describe('legal-document.service', () => {
  beforeEach(() => mockGet.mockReset());

  it('loads the published document by slug', async () => {
    const document = {
      slug: 'gizlilik-politikasi',
      title: 'Gizlilik Politikası',
      content: '## 1. Giriş\n',
      version: 4,
      published_at: null,
    };
    mockGet.mockResolvedValue({ data: { status: 'success', data: document } });

    await expect(getLegalDocumentDto('gizlilik-politikasi')).resolves.toEqual(document);
    expect(mockGet).toHaveBeenCalledWith('/legal-documents/gizlilik-politikasi');
  });

  it('fails when the response carries no document, so the screen shows its error state', async () => {
    mockGet.mockResolvedValue({ data: { status: 'success' } });

    await expect(getLegalDocumentDto('cerceve-sozlesme')).rejects.toThrow('cerceve-sozlesme');
  });
});
