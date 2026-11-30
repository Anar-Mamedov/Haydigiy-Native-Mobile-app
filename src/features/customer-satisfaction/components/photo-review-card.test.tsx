import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import type { CustomerReview } from '../types/customer-satisfaction.types';
import { PhotoReviewCard } from './photo-review-card';

const review: CustomerReview = {
  comment: 'Kalıbı tam, kumaşı güzel.',
  id: 26878,
  imageUrl: 'https://cdn.haydigiy.com/reviews/a.jpg',
  product: { imageUrl: null, name: 'Likralı Peplum Bluz', slug: 'likrali-peplum-bluz-100604', url: null },
  rating: 4,
  reviewer: 'A**e Y****z',
};

describe('PhotoReviewCard', () => {
  it('shows the rating, comment, masked name and product, and opens the product from the whole card', () => {
    const onPress = jest.fn();
    renderWithTamagui(<PhotoReviewCard onPress={onPress} review={review} />);

    expect(screen.getByLabelText('5 üzerinden 4 yıldız')).toBeTruthy();
    expect(screen.getByText('Kalıbı tam, kumaşı güzel.')).toBeTruthy();
    expect(screen.getByText('A**e Y****z')).toBeTruthy();
    expect(screen.getByText('Likralı Peplum Bluz')).toBeTruthy();

    fireEvent.press(screen.getByLabelText('Likralı Peplum Bluz ürün sayfasına git'));
    expect(onPress).toHaveBeenCalledWith(review);
  });

  it('draws no comment line for a photo-only review and hides the name on the compact home card', () => {
    renderWithTamagui(<PhotoReviewCard compact onPress={jest.fn()} review={{ ...review, comment: null }} />);

    expect(screen.queryByText('Kalıbı tam, kumaşı güzel.')).toBeNull();
    expect(screen.queryByText('A**e Y****z')).toBeNull();
    expect(screen.getByLabelText('5 üzerinden 4 yıldız')).toBeTruthy();
  });

  it('stays readable after a theme change (photo text is theme-independent)', () => {
    renderWithTamagui(<PhotoReviewCard onPress={jest.fn()} review={review} />, 'dark');

    expect(screen.getByText('Kalıbı tam, kumaşı güzel.')).toBeTruthy();
    expect(screen.getByText('Likralı Peplum Bluz')).toBeTruthy();
  });
});
