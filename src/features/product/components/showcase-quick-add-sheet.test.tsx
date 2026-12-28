import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { postNotifyStock } from '@/services/notify-stock.service';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { ShowcaseQuickAddController } from '../hooks/use-showcase-quick-add';
import { ShowcaseQuickAddSheet } from './showcase-quick-add-sheet';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/services/notify-stock.service', () => ({
  postNotifyStock: jest.fn(async () => undefined),
}));

jest.mock('@/features/auth/store/use-auth-store', () => ({
  useAuthStore: (selector: (state: { user: { id: number } }) => unknown) =>
    selector({ user: { id: 1 } }),
}));

jest.mock('@/features/shipping/api/shipping.queries', () => ({
  useShippingEstimateQuery: () => ({ data: undefined }),
}));

/** `id` genel beden tanımı, `pivotId` ürünün kendi beden satırı; bilerek farklılar. */
const SOLD_OUT_SIZE = {
  id: '233',
  name: 'L',
  pivotId: '4322',
  price: 0,
  quantity: 0,
  hasStock: false,
};

const controller = {
  activeProduct: { id: '95236', title: 'Uzun Kollu Gömlek', imageUrl: '' },
  close: jest.fn(),
  confirm: jest.fn(),
  detail: { title: 'Uzun Kollu Gömlek', variants: [SOLD_OUT_SIZE] },
  isLoadingVariants: false,
  pricing: { discountRate: 0, firstPrice: 0, hasDiscount: false, price: 309.99 },
  selectedVariant: SOLD_OUT_SIZE,
  setSelectedVariant: jest.fn(),
} as unknown as ShowcaseQuickAddController;

describe('ShowcaseQuickAddSheet — gelince haber ver', () => {
  it("requests the product's own size row and marks that size as requested", async () => {
    renderWithTamagui(<ShowcaseQuickAddSheet controller={controller} />);

    fireEvent.press(screen.getByTestId('sheet-notify-me'));

    await waitFor(() => {
      expect(screen.getByTestId('sheet-notify-requested')).toBeTruthy();
    });
    expect(postNotifyStock).toHaveBeenCalledTimes(1);
    expect(postNotifyStock).toHaveBeenCalledWith(4322);
  });
});
