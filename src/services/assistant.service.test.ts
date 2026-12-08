import { assistantHttpClient } from '@/lib/assistant-http';
import { postAssistantEvents, postAssistantResolutionDto, sendAssistantTurnDto } from './assistant.service';

jest.mock('@/lib/assistant-http', () => ({
  ASSISTANT_TURN_TIMEOUT_MS: 15_000,
  assistantHttpClient: { request: jest.fn() },
}));

const mockedRequest = assistantHttpClient.request as jest.Mock;
const events = [{ type: 'widget_close' as const, at: '2026-11-16T10:00:00.000Z' }];

describe('postAssistantEvents', () => {
  it('istek bitince çözülür, olayları oturum başlığıyla gönderir', async () => {
    mockedRequest.mockResolvedValueOnce({ status: 204, data: null });

    await expect(postAssistantEvents('ast_test', events)).resolves.toBeUndefined();

    expect(mockedRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        url: '/assistant/event',
        data: { events },
        headers: expect.objectContaining({ 'X-Assistant-Token': 'ast_test' }),
      }),
    );
  });

  it('401 dahil hiçbir hatada reddetmez (kapanıştaki logout sırası takılmaz)', async () => {
    mockedRequest.mockRejectedValueOnce(Object.assign(new Error('Unauthorized'), { response: { status: 401 } }));

    await expect(postAssistantEvents('ast_test', events)).resolves.toBeUndefined();
  });
});

describe('çözüm ölçümü uçları', () => {
  it('turn isteği X-Assistant-Resolution-Version: 1 başlığını taşır', async () => {
    mockedRequest.mockResolvedValueOnce({ status: 200, data: { blocks: [] } });

    await sendAssistantTurnDto('ast_test', 'c1', { type: 'select', id: 'menu.help', payload: 'p' });

    expect(mockedRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/assistant/turn',
        headers: expect.objectContaining({ 'X-Assistant-Resolution-Version': '1', 'X-Assistant-Token': 'ast_test' }),
      }),
    );
  });

  it('seçim /assistant/resolution ucuna Asistan token ile gider; 204 null döner', async () => {
    mockedRequest.mockResolvedValueOnce({ status: 204, data: '' });

    await expect(postAssistantResolutionDto('ast_test', { id: 'x', action: 'yes' })).resolves.toBeNull();

    expect(mockedRequest).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'POST', url: '/assistant/resolution', data: { id: 'x', action: 'yes' } }),
    );
  });
});
