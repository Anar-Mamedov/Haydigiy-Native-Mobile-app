import { AssistantApiError, postAssistantResolutionDto } from '@/services/assistant.service';
import { useAssistantStore } from '../store/use-assistant-store';
import { useAssistantResolutionStore } from '../store/use-assistant-resolution-store';
import {
  answerResolution,
  finishChatRating,
  isChatRatingDone,
  notifyResolutionShown,
  rateResolution,
} from './assistant-resolution-flow';

jest.mock('@/services/assistant.service', () => ({
  ...jest.requireActual('@/services/assistant.service'),
  postAssistantResolutionDto: jest.fn(),
}));

const mockedPost = postAssistantResolutionDto as jest.Mock;
const ID = '550e8400-e29b-41d4-a716-446655440000';

const setSession = (sessionId: string) =>
  useAssistantStore.getState().setSession({
    token: 'ast_test',
    sessionId,
    expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
    authLevel: 'guest',
    siteTokenSent: false,
  });

beforeEach(() => {
  jest.clearAllMocks();
  mockedPost.mockResolvedValue(null);
  useAssistantStore.getState().resetConversation();
  useAssistantResolutionStore.getState().reset();
  setSession('s1');
});

describe('sohbet çözüm ölçümü', () => {
  it('seçimi mevcut Asistan token ile gönderir; 204 → ok', async () => {
    await expect(answerResolution(ID, 'yes')).resolves.toBe('ok');
    expect(mockedPost).toHaveBeenCalledWith('ast_test', { id: ID, action: 'yes' });
  });

  it('409 → conflict, 404 → gone, ağ hatası → error', async () => {
    mockedPost.mockRejectedValueOnce(new AssistantApiError('http', 409, { code: 'conflict' }));
    await expect(answerResolution(ID, 'no')).resolves.toBe('conflict');
    mockedPost.mockRejectedValueOnce(new AssistantApiError('http', 404, null));
    await expect(answerResolution(ID, 'no')).resolves.toBe('gone');
    mockedPost.mockRejectedValueOnce(new AssistantApiError('network', 0, null));
    await expect(answerResolution(ID, 'no')).resolves.toBe('error');
  });

  it('oturum yoksa istek atılmaz', async () => {
    useAssistantStore.getState().resetConversation();
    await expect(answerResolution(ID, 'yes')).resolves.toBe('gone');
    expect(mockedPost).not.toHaveBeenCalled();
  });

  it('gösterim olayı kimlik başına bir kez gider', () => {
    notifyResolutionShown(ID, 'shown');
    notifyResolutionShown(ID, 'shown');
    notifyResolutionShown(ID, 'rating_shown');
    expect(mockedPost).toHaveBeenCalledTimes(2);
    expect(mockedPost).toHaveBeenNthCalledWith(1, 'ast_test', { id: ID, action: 'shown' });
    expect(mockedPost).toHaveBeenNthCalledWith(2, 'ast_test', { id: ID, action: 'rating_shown' });
  });

  it('puan verilince memnuniyet aynı oturumda tekrar sorulmaz; yeni oturumda sorulabilir', async () => {
    expect(isChatRatingDone()).toBe(false);
    await expect(rateResolution(ID, { stars: 5, comment: 'Teşekkürler' })).resolves.toBe('ok');
    expect(mockedPost).toHaveBeenLastCalledWith('ast_test', { id: ID, action: 'rating', stars: 5, comment: 'Teşekkürler' });
    expect(isChatRatingDone()).toBe(true);
    setSession('s2');
    expect(isChatRatingDone()).toBe(false);
    finishChatRating();
    expect(isChatRatingDone()).toBe(true);
  });

  it('bağlantı hatasında değerlendirme bitmiş sayılmaz (yeniden denenebilir)', async () => {
    mockedPost.mockRejectedValueOnce(new AssistantApiError('timeout', 0, null));
    await expect(rateResolution(ID, { stars: 2, comment: '' })).resolves.toBe('error');
    expect(isChatRatingDone()).toBe(false);
  });
});
