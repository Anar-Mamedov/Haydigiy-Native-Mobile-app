import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { KeyboardAwareSheetScrollView } from './keyboard-aware-sheet-scroll-view';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ bottom: 34, left: 0, right: 0, top: 47 }),
}));

describe('KeyboardAwareSheetScrollView', () => {
  it('leaves keyboard avoidance to the sheet instead of compensating a second time', () => {
    render(
      <KeyboardAwareSheetScrollView testID="sheet-scroll">
        <Text>Form</Text>
      </KeyboardAwareSheetScrollView>,
    );

    expect(screen.getByTestId('sheet-scroll').props.enabled).toBe(false);
    expect(screen.getByText('Form')).toBeTruthy();
  });

  it('keeps the shared no-bounce form defaults', () => {
    render(
      <KeyboardAwareSheetScrollView testID="sheet-scroll">
        <Text>Form</Text>
      </KeyboardAwareSheetScrollView>,
    );

    const scroll = screen.getByTestId('sheet-scroll');
    expect(scroll.props.bounces).toBe(false);
    expect(scroll.props.alwaysBounceVertical).toBe(false);
    expect(scroll.props.overScrollMode).toBe('never');
    expect(scroll.props.keyboardShouldPersistTaps).toBe('handled');
  });
});
