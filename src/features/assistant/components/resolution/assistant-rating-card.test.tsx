import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { AssistantRatingCard } from './assistant-rating-card';

const setup = (onSubmit = jest.fn().mockResolvedValue('ok')) => {
  const onFinish = jest.fn();
  const onShown = jest.fn();
  renderWithTamagui(<AssistantRatingCard onFinish={onFinish} onShown={onShown} onSubmit={onSubmit} phase="open" />);
  return { onFinish, onShown, onSubmit };
};

describe('AssistantRatingCard', () => {
  it('başlık, beş etiketli yıldız ve erişilebilir yorum alanı gösterir; açılınca onShown', () => {
    const { onShown } = setup();

    expect(screen.getByText('Haydi Asistan’dan memnun kaldınız mı?')).toBeTruthy();
    ['1 yıldız, Çok kötü', '2 yıldız, Kötü', '3 yıldız, Orta', '4 yıldız, İyi', '5 yıldız, Çok iyi'].forEach((label) =>
      expect(screen.getByLabelText(label)).toBeTruthy(),
    );
    expect(screen.getByLabelText('Yorumunuz (isteğe bağlı)')).toBeTruthy();
    expect(screen.getByText('0/200')).toBeTruthy();
    expect(onShown).toHaveBeenCalledTimes(1);
  });

  it('puansız gönderimde uyarı gösterir, istek atmaz', () => {
    const { onSubmit } = setup();

    fireEvent.press(screen.getByTestId('assistant-rating-card-submit'));

    expect(screen.getByText('Lütfen 1 ile 5 arasında bir puan seçin.')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('puan + yorumla gönderir; başarıda onFinish("done")', async () => {
    const { onSubmit, onFinish } = setup();

    fireEvent.press(screen.getByLabelText('4 yıldız, İyi'));
    fireEvent.changeText(screen.getByLabelText('Yorumunuz (isteğe bağlı)'), 'Teşekkürler');
    expect(screen.getByText('11/200')).toBeTruthy();
    fireEvent.press(screen.getByTestId('assistant-rating-card-submit'));

    await waitFor(() => expect(onFinish).toHaveBeenCalledWith('done'));
    expect(onSubmit).toHaveBeenCalledWith({ stars: 4, comment: 'Teşekkürler' });
  });

  it('bağlantı hatasında kart açık kalır, seçim korunur ve yeniden gönderilir', async () => {
    const onSubmit = jest.fn().mockResolvedValueOnce('error').mockResolvedValueOnce('conflict');
    const { onFinish } = setup(onSubmit);

    fireEvent.press(screen.getByLabelText('2 yıldız, Kötü'));
    fireEvent.press(screen.getByTestId('assistant-rating-card-submit'));
    await waitFor(() => expect(screen.getByTestId('assistant-rating-card-error')).toBeTruthy());
    expect(onFinish).not.toHaveBeenCalled();
    expect(screen.getByLabelText('2 yıldız, Kötü').props.accessibilityState).toEqual(expect.objectContaining({ checked: true }));

    fireEvent.press(screen.getByTestId('assistant-rating-card-submit'));
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith('conflict'));
    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(onSubmit).toHaveBeenLastCalledWith({ stars: 2, comment: '' });
  });

  it('kapat düğmesi onFinish("closed") çağırır, istek atmaz', () => {
    const { onSubmit, onFinish } = setup();

    fireEvent.press(screen.getByLabelText('Değerlendirmeyi kapat'));

    expect(onFinish).toHaveBeenCalledWith('closed');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('sonuçlanan kart durum satırına döner; kapatılan kart hiçbir şey çizmez', () => {
    const { rerender } = renderWithTamagui(
      <AssistantRatingCard onFinish={jest.fn()} onShown={jest.fn()} onSubmit={jest.fn()} phase="done" />,
    );
    expect(screen.getByText('Değerlendirmeniz için teşekkürler.')).toBeTruthy();

    rerender(<AssistantRatingCard onFinish={jest.fn()} onShown={jest.fn()} onSubmit={jest.fn()} phase="closed" />);
    expect(screen.queryByText('Değerlendirmeniz için teşekkürler.')).toBeNull();
    expect(screen.queryByText('Haydi Asistan’dan memnun kaldınız mı?')).toBeNull();
  });
});
