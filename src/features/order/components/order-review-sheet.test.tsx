import { fireEvent, screen } from '@testing-library/react-native';
import { OrderReviewSheet } from './order-review-sheet';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { ReviewTarget } from '@/types/review.types';
import { getLegalDocumentDto } from '@/services/legal-document.service';

jest.mock('expo-router', () => ({
  usePathname: () => '/orders',
  useRouter: () => ({ back: jest.fn(), canGoBack: () => false, push: jest.fn(), replace: jest.fn() }),
}));

jest.mock('tamagui', () => {
  const React = jest.requireActual('react');
  const { View } = jest.requireActual('react-native');

  const SheetRoot = function SheetRoot({ children, open, ...props }: any) {
    if (!open) return null;
    return React.createElement(View, { testID: 'order-review-sheet', ...props }, children);
  };
  SheetRoot.Overlay = function SheetOverlay(props: any) {
    return React.createElement(View, { testID: 'order-review-sheet-overlay', ...props });
  };
  SheetRoot.Frame = function SheetFrame({ children, ...props }: any) {
    return React.createElement(View, { testID: 'order-review-sheet-frame', ...props }, children);
  };

  return { ...jest.requireActual('tamagui'), Sheet: SheetRoot };
});

jest.mock('@/services/legal-document.service', () => ({
  getLegalDocumentDto: jest.fn(),
}));

jest.mock('../api/review.mutations', () => ({
  useSubmitReviewMutation: () => ({ isPending: false, mutateAsync: jest.fn() }),
}));

const item: ReviewTarget = {
  id: 1,
  image: null,
  name: 'Test Ürün',
  quantity: 1,
  slug: 'test-urun',
  variantName: 'M',
};

describe('OrderReviewSheet', () => {
  it('keeps the review form keyboard-aware inside the sheet', () => {
    renderWithTamagui(<OrderReviewSheet item={item} onOpenChange={jest.fn()} open orderId="order-1" />);

    expect(screen.getByTestId('order-review-sheet').props.moveOnKeyboardChange).toBe(true);

    const scroller = screen.getByTestId('order-review-keyboard-aware-scroll');
    expect(scroller.props.keyboardShouldPersistTaps).toBe('handled');
    expect(scroller.props.bounces).toBe(false);
    expect(scroller.props.alwaysBounceVertical).toBe(false);
    expect(scroller.props.overScrollMode).toBe('never');
    expect(screen.getByPlaceholderText('Ürün hakkındaki düşüncelerinizi paylaşın.')).toBeTruthy();
  });

  // Tam ekran yüzde snap klavye açılınca kalkamıyordu; Boy/Kilo sayı klavyesinin altında kalıyordu.
  it('is a fitted form sheet that can lift above the keyboard', () => {
    renderWithTamagui(<OrderReviewSheet item={item} onOpenChange={jest.fn()} open orderId="order-1" />);

    const sheet = screen.getByTestId('order-review-sheet');
    expect(sheet.props.snapPointsMode).toBe('fit');
    expect(sheet.props.snapPoints).toBeUndefined();
    expect(sheet.props.dismissOnSnapToBottom).toBeUndefined();

    const frame = screen.getByTestId('order-review-sheet-frame');
    expect(typeof frame.props.maxHeight).toBe('number');
    expect(frame.props.adjustPaddingForOffscreenContent).toBe(true);
    expect(frame.props.overflow).toBe('visible');
    expect(screen.getByTestId('order-review-sheet-bottom-cover')).toBeTruthy();
  });

  it('starts from an empty form after it is closed', () => {
    const onOpenChange = jest.fn();
    renderWithTamagui(<OrderReviewSheet item={item} onOpenChange={onOpenChange} open orderId="order-1" />);

    const placeholder = 'Ürün hakkındaki düşüncelerinizi paylaşın.';
    fireEvent.changeText(screen.getByPlaceholderText(placeholder), 'Kalıbı tam oldu');
    fireEvent.press(screen.getByLabelText('Kapat'));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByPlaceholderText(placeholder).props.value).toBe('');
  });

  it('labels every review input for screen readers', () => {
    renderWithTamagui(<OrderReviewSheet item={item} onOpenChange={jest.fn()} open orderId="order-1" />);

    for (const label of ['Yorumunuz', 'Boy (cm)', 'Kilo (kg)']) {
      expect(screen.getByLabelText(label)).toBeTruthy();
    }
  });

  it('opens the shared Aydınlatma Metni inside the sheet and keeps the entered review', async () => {
    jest.mocked(getLegalDocumentDto).mockResolvedValue({
      slug: 'kisisel-verilerin-korunmasi',
      title: 'Kişisel Verilerin Korunmasına İlişkin Aydınlatma Metni',
      content: '## 1. Giriş\n\nVeri sorumlusu metni.\n',
      version: 3,
      published_at: '2026-11-18T00:00:00+03:00',
    });
    renderWithTamagui(<OrderReviewSheet item={item} onOpenChange={jest.fn()} open orderId="order-1" />);

    const placeholder = 'Ürün hakkındaki düşüncelerinizi paylaşın.';
    fireEvent.changeText(screen.getByPlaceholderText(placeholder), 'Kalıbı tam oldu');

    fireEvent.press(screen.getByRole('link', { name: 'Aydınlatma Metni' }));

    // Kayıt ve giriş ekranlarıyla aynı belge: connect'teki KVKK Aydınlatma Metni
    expect(screen.getByTestId('order-review-disclosure')).toBeTruthy();
    expect(await screen.findByText('1. Giriş')).toBeTruthy();
    expect(getLegalDocumentDto).toHaveBeenCalledWith('kisisel-verilerin-korunmasi');
    expect(screen.queryByPlaceholderText(placeholder)).toBeNull();

    fireEvent.press(screen.getByText('Geri'));

    expect(screen.queryByTestId('order-review-disclosure')).toBeNull();
    expect(screen.getByPlaceholderText(placeholder).props.value).toBe('Kalıbı tam oldu');
  });
});
