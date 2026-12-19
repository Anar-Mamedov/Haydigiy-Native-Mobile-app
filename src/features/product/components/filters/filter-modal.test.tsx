import { ComponentProps } from 'react';
import { Modal } from 'react-native';
import { fireEvent, screen, within } from '@testing-library/react-native';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { ProductAvailableFilters } from '@/types/product.types';
import { FilterModal } from './filter-modal';

type ModalProps = ComponentProps<typeof FilterModal>;

const FABRICS = ['Pamuk', 'Keten', 'Viskon', 'Yün', 'İpek', 'Saten', 'Şifon', 'Kadife', 'Denim'];

const availableFilters: ProductAvailableFilters = {
  colors: [
    { id: 11, name: 'Kırmızı', hex: '#ff0000' },
    { id: 12, name: 'Mavi', hex: '#0000ff' },
  ],
  variants: [
    { id: 1, name: 'S' },
    { id: 2, name: 'M' },
  ],
  properties: FABRICS.map((name, index) => ({ id: 21 + index, name, parentId: 5, parentName: 'Kumaş' })),
  priceRanges: [
    { label: '0 - 100 TL', min: 0, max: 100 },
    { label: '100 TL üzeri', min: 100, max: null },
  ],
  productCategories: [{ id: 100, name: 'KADIN', slug: 'kadin', parentId: null }],
  categoryChildren: [],
  useProductCategoryFilters: true,
  hasCombinationProduct: true,
  hasOpportunityPackage: true,
};

function renderFilter(overrides: Partial<ModalProps> = {}, theme: 'light' | 'dark' = 'light') {
  const onApply = jest.fn();
  const onOpenChange = jest.fn();
  const props: ModalProps = { activeFilters: {}, availableFilters, onApply, onOpenChange, open: true, ...overrides };
  const { rerender } = renderWithTamagui(<FilterModal {...props} />, theme);
  return {
    onApply,
    onOpenChange,
    update: (next: Partial<ModalProps>) => rerender(<FilterModal {...props} {...next} />),
  };
}

const openSection = (title: string) => fireEvent.press(screen.getByLabelText(`${title} filtresini aç`));
const goBack = () => fireEvent.press(screen.getByLabelText('Filtrelere dön'));
const isDisabled = (name: string) => Boolean(screen.getByRole('button', { name }).props['aria-disabled']);

describe('FilterModal', () => {
  it('opens full screen on the list of sections', () => {
    renderFilter();

    expect(screen.UNSAFE_getByType(Modal).props.presentationStyle).toBe('fullScreen');
    expect(screen.getByText('Filtrele')).toBeTruthy();
    ['Kategoriler', 'Beden', 'Renk', 'Fiyat Aralığı', 'Kumaş'].forEach((title) =>
      expect(screen.getByLabelText(`${title} filtresini aç`)).toBeTruthy(),
    );
    expect(screen.queryByText(/Seçilen Filtreler/)).toBeNull();
  });

  // Regresyon (HMA-87): her seçim listeyi anında yeniden çekiyordu.
  it('applies the picks of several sections together with Onayla', () => {
    const { onApply, onOpenChange } = renderFilter({ activeFilters: { colors: '11' } });
    expect(isDisabled('Onayla')).toBe(true);

    openSection('Beden');
    fireEvent.press(screen.getByLabelText('M beden filtresi'));
    goBack();
    openSection('Fiyat Aralığı');
    fireEvent.press(screen.getByRole('radio', { name: '0 - 100 TL fiyat filtresi' }));
    expect(onApply).not.toHaveBeenCalled();

    fireEvent.press(screen.getByText('Onayla'));
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledWith({
      colors: '11',
      variants: '2',
      price_range: '1',
      min_price: '0',
      max_price: '100',
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('shows the selected count on the rows and the selections as removable chips', () => {
    const { onApply } = renderFilter({ activeFilters: { variants: '1,2', colors: '11' } });

    expect(screen.getByLabelText('Beden filtresini aç').props.accessibilityValue).toEqual({ text: '2 seçili' });
    expect(within(screen.getByLabelText('Beden filtresini aç')).getByText('2')).toBeTruthy();
    expect(screen.getByLabelText('Kumaş filtresini aç').props.accessibilityValue?.text).toBeUndefined();

    fireEvent.press(screen.getByLabelText('S filtresini kaldır'));
    expect(screen.queryByLabelText('S filtresini kaldır')).toBeNull();
    expect(screen.getByLabelText('Kırmızı filtresini kaldır')).toBeTruthy();
    expect(onApply).not.toHaveBeenCalled();

    fireEvent.press(screen.getByText('Onayla'));
    expect(onApply).toHaveBeenCalledWith({ variants: '2', colors: '11' });
  });

  it('clears only the opened section from its header, still as a draft', () => {
    const { onApply } = renderFilter({ activeFilters: { variants: '1', colors: '11' } });

    openSection('Beden');
    fireEvent.press(screen.getByLabelText('Beden seçimlerini temizle'));
    expect(screen.queryByLabelText('Beden seçimlerini temizle')).toBeNull();
    expect(onApply).not.toHaveBeenCalled();

    fireEvent.press(screen.getByText('Onayla'));
    expect(onApply).toHaveBeenCalledWith({ variants: undefined, colors: '11' });
  });

  it('offers a search only in long sections and resets it on return', () => {
    renderFilter();

    openSection('Beden');
    expect(screen.queryByLabelText('Beden içinde ara')).toBeNull();
    goBack();

    openSection('Kumaş');
    fireEvent.changeText(screen.getByLabelText('Kumaş içinde ara'), 'ipek');
    expect(screen.getByText('İpek')).toBeTruthy();
    expect(screen.queryByText('Pamuk')).toBeNull();
    goBack();

    openSection('Kumaş');
    expect(screen.getByLabelText('Kumaş içinde ara').props.value).toBe('');
  });

  it('keeps the search and Onayla outside the scrolled options', () => {
    renderFilter();
    openSection('Kumaş');

    const options = screen.getByTestId('filter-section-scroll');
    expect(options.props.keyboardShouldPersistTaps).toBe('handled');
    expect(within(options).queryByLabelText('Kumaş içinde ara')).toBeNull();
    expect(within(options).queryByText('Onayla')).toBeNull();
    expect(within(options).getByText('Pamuk')).toBeTruthy();
  });

  it('holds the category picks in the draft', () => {
    const { onApply } = renderFilter();

    openSection('Kategoriler');
    fireEvent.press(screen.getByLabelText('KADIN kategori filtresi'));
    expect(screen.getByLabelText('KADIN kategori filtresi').props.accessibilityState.checked).toBe(true);
    expect(onApply).not.toHaveBeenCalled();

    fireEvent.press(screen.getByText('Onayla'));
    expect(onApply).toHaveBeenCalledWith({ product_categories: '100' });
  });

  it('toggles the special product filters as draft switches', () => {
    const { onApply } = renderFilter();

    fireEvent.press(screen.getByRole('switch', { name: 'Fırsat Ürünleri' }));
    expect(screen.getByRole('switch', { name: 'Fırsat Ürünleri' }).props.accessibilityState.checked).toBe(true);
    expect(onApply).not.toHaveBeenCalled();

    fireEvent.press(screen.getByText('Onayla'));
    expect(onApply).toHaveBeenCalledWith({ has_opportunity_package: '1' });
  });

  it('clears everything at once and closes', () => {
    const { onApply, onOpenChange } = renderFilter({ activeFilters: { variants: '1', has_combination_product: '1' } });

    fireEvent.press(screen.getByText('Temizle'));

    expect(onApply).toHaveBeenCalledWith({});
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('has nothing to clear or apply without a selection', () => {
    renderFilter();

    expect(isDisabled('Temizle')).toBe(true);
    expect(isDisabled('Onayla')).toBe(true);
  });

  // Web kararı: pencereyi kapatmak taslağı atmaz, uygular.
  it('applies the draft when it is closed with X', () => {
    const { onApply, onOpenChange } = renderFilter();

    openSection('Beden');
    fireEvent.press(screen.getByLabelText('S beden filtresi'));
    goBack();
    fireEvent.press(screen.getByLabelText('Filtreyi kapat'));

    expect(onApply).toHaveBeenCalledWith({ variants: '1' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('does not refetch the listing when it is closed without a change', () => {
    const { onApply, onOpenChange } = renderFilter({ activeFilters: { variants: '1' } });

    fireEvent.press(screen.getByLabelText('Filtreyi kapat'));

    expect(onApply).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('returns to the list first with the Android back button, then closes', () => {
    const { onOpenChange } = renderFilter();
    openSection('Beden');

    fireEvent(screen.UNSAFE_getByType(Modal), 'requestClose');
    expect(screen.getByLabelText('Beden filtresini aç')).toBeTruthy();
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent(screen.UNSAFE_getByType(Modal), 'requestClose');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('slides the section in from the right and the list back from the left', () => {
    renderFilter();
    expect(screen.getByTestId('filter-modal-list').props.entering).toBeUndefined();

    openSection('Beden');
    expect(screen.getByTestId('filter-modal-section').props.entering.name).toBe('SlideInRight');

    goBack();
    expect(screen.getByTestId('filter-modal-list').props.entering.name).toBe('SlideInLeft');
  });

  it('starts from the list and the applied filters every time it opens', () => {
    const { update } = renderFilter();
    openSection('Beden');
    fireEvent.press(screen.getByLabelText('S beden filtresi'));

    update({ open: false });
    update({ open: true });

    expect(screen.getByLabelText('Beden filtresini aç').props.accessibilityValue?.text).toBeUndefined();
    expect(isDisabled('Onayla')).toBe(true);
  });

  it('tells when the listing offers no filter', () => {
    renderFilter({ availableFilters: undefined });

    expect(screen.getByText('Bu listede kullanılabilir filtre yok')).toBeTruthy();
  });

  it('keeps the labels readable in the dark theme', () => {
    renderFilter({ activeFilters: { colors: '11' } }, 'dark');

    expect(screen.getByText('Filtrele')).toBeTruthy();
    expect(screen.getByText('Kırmızı')).toBeTruthy();
    openSection('Renk');
    expect(screen.getByText('Mavi')).toBeTruthy();
    expect(screen.getByText('Onayla')).toBeTruthy();
  });
});
