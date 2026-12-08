import { Dimensions } from 'react-native';
import { fireEvent, screen, within } from '@testing-library/react-native';
import { getFitSheetMaxHeight } from '@/components/ui/use-fit-sheet-max-height';
import { useAssistantResolutionStore } from '@/features/assistant/store/use-assistant-resolution-store';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { OrderCancelResultSheet } from './order-cancel-result-sheet';

jest.mock('tamagui', () => {
  const React = jest.requireActual('react');
  const { View } = jest.requireActual('react-native');

  const SheetRoot = function SheetRoot({ children, open, ...props }: any) {
    if (!open) return null;
    return React.createElement(View, { testID: 'order-cancel-result-sheet', ...props }, children);
  };
  SheetRoot.Overlay = function SheetOverlay(props: any) {
    return React.createElement(View, props);
  };
  SheetRoot.Frame = function SheetFrame({ children, ...props }: any) {
    return React.createElement(View, props, children);
  };

  return { ...jest.requireActual('tamagui'), Sheet: SheetRoot };
});

jest.mock('@/features/assistant/services/assistant-operation-rating', () => ({
  closeOperationRating: jest.fn(),
  notifyOperationRatingShown: jest.fn(),
  rateOperation: jest.fn(),
}));

const rating = jest.requireMock('@/features/assistant/services/assistant-operation-rating') as Record<string, jest.Mock>;
const ID = '550e8400-e29b-41d4-a716-446655440000';
const RESULT = { tone: 'success' as const, message: 'Siparişiniz iptal edildi.', assistantRatingId: ID };

beforeEach(() => {
  jest.clearAllMocks();
  useAssistantResolutionStore.getState().reset();
});

describe('OrderCancelResultSheet', () => {
  it('sonuç mesajının altında memnuniyet kartını gösterir ve rating_shown bildirir', () => {
    renderWithTamagui(<OrderCancelResultSheet onClose={jest.fn()} result={RESULT} />);

    expect(screen.getByText('Başarılı')).toBeTruthy();
    expect(screen.getByText('Siparişiniz iptal edildi.')).toBeTruthy();
    expect(screen.getByText('Haydi Asistan’dan memnun kaldınız mı?')).toBeTruthy();
    expect(rating.notifyOperationRatingShown).toHaveBeenCalledWith(ID);
  });

  it('kapatılan kart aynı oturumda yeniden açılmaz; sayfa yine sonucu gösterir', () => {
    useAssistantResolutionStore.getState().closeOperationRating(ID);
    renderWithTamagui(<OrderCancelResultSheet onClose={jest.fn()} result={{ ...RESULT, tone: 'error', message: 'İptal işlemi tamamlanamadı.' }} />);

    expect(screen.getByText('Hata')).toBeTruthy();
    expect(screen.getByText('İptal işlemi tamamlanamadı.')).toBeTruthy();
    expect(screen.queryByText('Haydi Asistan’dan memnun kaldınız mı?')).toBeNull();
  });

  it('Tamam ve kapat düğmesi onClose çağırır; sonuç yoksa sayfa kapalıdır', () => {
    const onClose = jest.fn();
    const { rerender } = renderWithTamagui(<OrderCancelResultSheet onClose={onClose} result={RESULT} />);

    fireEvent.press(screen.getByTestId('order-cancel-result-done'));
    fireEvent.press(screen.getByLabelText('Kapat'));
    expect(onClose).toHaveBeenCalledTimes(2);

    rerender(<OrderCancelResultSheet onClose={onClose} result={null} />);
    expect(screen.queryByTestId('order-cancel-result-sheet')).toBeNull();
  });

  describe('klavye uyumlu form sheet standardı (yorum alanı)', () => {
    it('klavyeyle kayar, içeriğe sığar ve alt kaydırma noktası yoktur', () => {
      renderWithTamagui(<OrderCancelResultSheet onClose={jest.fn()} result={RESULT} />);

      const sheet = screen.getByTestId('order-cancel-result-sheet');
      expect(sheet.props.moveOnKeyboardChange).toBe(true);
      expect(sheet.props.snapPointsMode).toBe('fit');
      expect(sheet.props.snapPoints).toBeUndefined();
      expect(sheet.props.dismissOnSnapToBottom).toBeUndefined();
    });

    it('çerçeve sınırlı, alt şerit örtülü; içerik klavye uyumlu kaydırıcıda ve sıçramasız', () => {
      renderWithTamagui(<OrderCancelResultSheet onClose={jest.fn()} result={RESULT} />);

      const frame = screen.getByTestId('order-cancel-result-sheet-frame');
      expect(frame.props.maxHeight).toBe(getFitSheetMaxHeight(Dimensions.get('window').height, 40));
      expect(frame.props.adjustPaddingForOffscreenContent).toBe(true);
      expect(frame.props.overflow).toBe('visible');
      expect(screen.getByTestId('order-cancel-result-sheet-bottom-cover')).toBeTruthy();

      const scroll = screen.getByTestId('order-cancel-result-keyboard-aware-scroll');
      expect(scroll.props.bounces).toBe(false);
      expect(scroll.props.alwaysBounceVertical).toBe(false);
      expect(scroll.props.overScrollMode).toBe('never');
      expect(within(scroll).getByLabelText('Yorumunuz (isteğe bağlı)')).toBeTruthy();
      expect(within(scroll).queryByLabelText('Kapat')).toBeNull();
    });
  });
});
