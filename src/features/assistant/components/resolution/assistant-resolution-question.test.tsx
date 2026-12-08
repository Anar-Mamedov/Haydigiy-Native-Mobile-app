import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { useAssistantResolutionStore } from '../../store/use-assistant-resolution-store';
import { AssistantResolutionQuestion } from './assistant-resolution-question';

jest.mock('../../services/assistant-resolution-flow', () => ({
  answerResolution: jest.fn(),
  finishChatRating: jest.fn(),
  isChatRatingDone: jest.fn(() => false),
  notifyResolutionShown: jest.fn(),
  rateResolution: jest.fn(),
}));

const flow = jest.requireMock('../../services/assistant-resolution-flow') as Record<string, jest.Mock>;
const ID = '550e8400-e29b-41d4-a716-446655440000';

beforeEach(() => {
  jest.clearAllMocks();
  flow.isChatRatingDone.mockReturnValue(false);
  useAssistantResolutionStore.getState().reset();
});

describe('AssistantResolutionQuestion', () => {
  it('"Sorunun çözüldü mü?" ve Evet/Hayır gösterir, görününce shown bildirir', () => {
    renderWithTamagui(<AssistantResolutionQuestion resolutionId={ID} />);

    expect(screen.getByText('Sorunun çözüldü mü?')).toBeTruthy();
    expect(screen.getByText('Evet')).toBeTruthy();
    expect(screen.getByText('Hayır')).toBeTruthy();
    expect(flow.notifyResolutionShown).toHaveBeenCalledWith(ID, 'shown');
  });

  it('Evet kabul edilince teşekkür + memnuniyet kartı açılır ve rating_shown gider', async () => {
    flow.answerResolution.mockResolvedValueOnce('ok');
    renderWithTamagui(<AssistantResolutionQuestion resolutionId={ID} />);

    fireEvent.press(screen.getByTestId('assistant-resolution-yes'));

    await waitFor(() => expect(screen.getByText('Teşekkürler, yanıtınızı aldık.')).toBeTruthy());
    expect(flow.answerResolution).toHaveBeenCalledWith(ID, 'yes');
    expect(screen.getByText('Haydi Asistan’dan memnun kaldınız mı?')).toBeTruthy();
    expect(flow.notifyResolutionShown).toHaveBeenCalledWith(ID, 'rating_shown');
    expect(screen.queryByText('Sorunun çözüldü mü?')).toBeNull();
  });

  it('oturumda memnuniyet sonuçlandıysa kart açılmaz', async () => {
    flow.isChatRatingDone.mockReturnValue(true);
    flow.answerResolution.mockResolvedValueOnce('ok');
    renderWithTamagui(<AssistantResolutionQuestion resolutionId={ID} />);

    fireEvent.press(screen.getByTestId('assistant-resolution-no'));

    await waitFor(() => expect(screen.getByText('Teşekkürler, yanıtınızı aldık.')).toBeTruthy());
    expect(screen.queryByText('Haydi Asistan’dan memnun kaldınız mı?')).toBeNull();
  });

  it('bağlantı hatasında uyarı gösterir, aynı seçim yeniden gönderilebilir', async () => {
    flow.answerResolution.mockResolvedValueOnce('error').mockResolvedValueOnce('ok');
    renderWithTamagui(<AssistantResolutionQuestion resolutionId={ID} />);

    fireEvent.press(screen.getByTestId('assistant-resolution-no'));
    await waitFor(() => expect(screen.getByTestId('assistant-resolution-error')).toBeTruthy());
    expect(screen.getByTestId('assistant-resolution-no')).toBeTruthy();

    fireEvent.press(screen.getByTestId('assistant-resolution-no'));
    await waitFor(() => expect(screen.getByText('Teşekkürler, yanıtınızı aldık.')).toBeTruthy());
    expect(flow.answerResolution).toHaveBeenCalledTimes(2);
    expect(flow.answerResolution).toHaveBeenLastCalledWith(ID, 'no');
  });

  it('409 → "daha önce yanıt verdiniz", yıldız kartı açılmaz; 404 → kart gizlenir', async () => {
    flow.answerResolution.mockResolvedValueOnce('conflict');
    const { unmount } = renderWithTamagui(<AssistantResolutionQuestion resolutionId={ID} />);
    fireEvent.press(screen.getByTestId('assistant-resolution-yes'));
    await waitFor(() => expect(screen.getByText('Bu soruya daha önce yanıt verdiniz.')).toBeTruthy());
    expect(screen.queryByText('Haydi Asistan’dan memnun kaldınız mı?')).toBeNull();
    unmount();

    const other = '7d3f0c1e-9a4b-4c2d-8e5f-0a1b2c3d4e5f';
    flow.answerResolution.mockResolvedValueOnce('gone');
    renderWithTamagui(<AssistantResolutionQuestion resolutionId={other} />);
    fireEvent.press(screen.getByTestId('assistant-resolution-yes'));
    await waitFor(() => expect(screen.queryByText('Sorunun çözüldü mü?')).toBeNull());
  });

  it('ekran yeniden açılınca yanıtlanmış soru tekrar sorulmaz', async () => {
    act(() => useAssistantResolutionStore.getState().updateProgress(ID, { answer: 'answered', rating: 'done' }));
    renderWithTamagui(<AssistantResolutionQuestion resolutionId={ID} />);

    expect(screen.queryByText('Sorunun çözüldü mü?')).toBeNull();
    expect(screen.getByText('Değerlendirmeniz için teşekkürler.')).toBeTruthy();
    expect(flow.notifyResolutionShown).not.toHaveBeenCalled();
  });
});
