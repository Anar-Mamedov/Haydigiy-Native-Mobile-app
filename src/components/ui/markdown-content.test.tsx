import { fireEvent, screen } from '@testing-library/react-native';
import { MarkdownContent } from '@/components/ui/markdown-content';
import { renderWithTamagui } from '@/test/render-with-tamagui';

describe('MarkdownContent', () => {
  it('renders markdown syntax as native content', () => {
    renderWithTamagui(
      <MarkdownContent>{'# Ürün Başlığı\n\nBu **kalın** ve *italik* açıklama.'}</MarkdownContent>
    );

    expect(screen.getByText('Ürün Başlığı')).toBeTruthy();
    expect(screen.getByText('kalın')).toBeTruthy();
    expect(screen.getByText('italik')).toBeTruthy();
    expect(screen.queryByText('# Ürün Başlığı')).toBeNull();
    expect(screen.queryByText('Bu **kalın** ve *italik* açıklama.')).toBeNull();
  });

  it('hands link presses to onLinkPress instead of opening the address', () => {
    const onLinkPress = jest.fn();
    renderWithTamagui(
      <MarkdownContent onLinkPress={onLinkPress}>{'Ayrıntılar [Çerez Politikası](/cerez-politikasi) sayfasında.'}</MarkdownContent>
    );

    fireEvent.press(screen.getByText('Çerez Politikası'));

    expect(onLinkPress).toHaveBeenCalledWith('/cerez-politikasi');
  });

  it('can keep straight quotes and ellipses as written', () => {
    renderWithTamagui(
      <MarkdownContent smartTypography={false}>{'Şirket ("Şirket" olarak anılacaktır)...'}</MarkdownContent>
    );

    expect(screen.getByText('Şirket ("Şirket" olarak anılacaktır)...')).toBeTruthy();
  });
});
