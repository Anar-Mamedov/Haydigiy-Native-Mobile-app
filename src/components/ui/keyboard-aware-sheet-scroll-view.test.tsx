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

  it('tracks its viewport and content for focused-field scrolling without hiding caller handlers', () => {
    const onLayout = jest.fn();
    const onScroll = jest.fn();
    render(
      <KeyboardAwareSheetScrollView onLayout={onLayout} onScroll={onScroll} testID="sheet-scroll">
        <Text>Form</Text>
      </KeyboardAwareSheetScrollView>,
    );

    const scroll = screen.getByTestId('sheet-scroll');
    expect(scroll.props.innerViewRef).toEqual({ current: null });

    const layoutEvent = { nativeEvent: { layout: { height: 320, width: 400, x: 0, y: 0 } } };
    const scrollEvent = { nativeEvent: { contentOffset: { x: 0, y: 40 } } };
    scroll.props.onLayout(layoutEvent);
    scroll.props.onScroll(scrollEvent);

    expect(onLayout).toHaveBeenCalledWith(layoutEvent);
    expect(onScroll).toHaveBeenCalledWith(scrollEvent);
  });
});
