import { Modal, Text } from 'react-native';
import { fireEvent, screen } from '@testing-library/react-native';
import { FullScreenModal } from '@/components/ui/full-screen-modal';
import { renderWithTamagui } from '@/test/render-with-tamagui';

const renderModal = (open: boolean, onRequestClose = jest.fn()) => {
  renderWithTamagui(
    <FullScreenModal onRequestClose={onRequestClose} open={open} testID="surface">
      <Text>İçerik</Text>
    </FullScreenModal>,
  );
  return onRequestClose;
};

describe('FullScreenModal', () => {
  it('covers the whole screen while open and renders nothing while closed', () => {
    renderModal(true);

    expect(screen.getByText('İçerik')).toBeTruthy();
    expect(screen.UNSAFE_getByType(Modal).props).toEqual(
      expect.objectContaining({ animationType: 'slide', presentationStyle: 'fullScreen', visible: true }),
    );
  });

  it('does not render its content while closed', () => {
    renderModal(false);

    expect(screen.queryByText('İçerik')).toBeNull();
  });

  it('reports the Android back button', () => {
    const onRequestClose = renderModal(true);

    fireEvent(screen.UNSAFE_getByType(Modal), 'requestClose');
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });
});
