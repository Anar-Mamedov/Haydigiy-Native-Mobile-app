import { Keyboard, type EmitterSubscription } from 'react-native';
import { act } from '@testing-library/react-native';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { DEFAULT_ASSISTANT_TEXTS } from '../utils/assistant-texts';
import { AssistantMessageList } from './assistant-message-list';

const mockScrollToEnd = jest.fn();
const mockListTarget = 42;

jest.mock('@/components/ui/keyboard-aware-form-scroll-view', () => {
  const React = jest.requireActual('react');
  const { View } = jest.requireActual('react-native');
  return {
    KeyboardAwareFormScrollView: ({ children, ref, ...props }: any) => {
      React.useImperativeHandle(ref, () => ({ getScrollableNode: () => mockListTarget, scrollToEnd: mockScrollToEnd }));
      return React.createElement(View, props, children);
    },
  };
});

// Liste boş; mesaj öğesi (expo-router bağımlılığı) bu testin konusu değil.
jest.mock('./assistant-message-item', () => ({ AssistantMessageItem: () => null }));

const keyboardController = jest.requireMock('react-native-keyboard-controller') as {
  useReanimatedFocusedInput: () => { input: { value: unknown } };
};

let keyboardDidShow: (() => void) | undefined;

const focusInput = (parentScrollViewTarget: number | null) => {
  keyboardController.useReanimatedFocusedInput = () => ({
    input: { value: parentScrollViewTarget === null ? null : { target: 7, parentScrollViewTarget, layout: {} } },
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  keyboardDidShow = undefined;
  jest.spyOn(Keyboard, 'addListener').mockImplementation(((event: string, handler: () => void) => {
    if (event === 'keyboardDidShow') keyboardDidShow = handler;
    return { remove: jest.fn() } as unknown as EmitterSubscription;
  }) as typeof Keyboard.addListener);
});

afterEach(() => jest.restoreAllMocks());

describe('AssistantMessageList — klavye', () => {
  it('yazı kutusu (liste dışı) odaklanınca ve sohbetin sonundaysa son mesajlara kaydırır', () => {
    focusInput(null);
    renderWithTamagui(<AssistantMessageList bottomBarHeight={52} texts={DEFAULT_ASSISTANT_TEXTS} />);
    mockScrollToEnd.mockClear();

    act(() => keyboardDidShow?.());

    expect(mockScrollToEnd).toHaveBeenCalledWith({ animated: true });
  });

  it('listedeki bir alan (memnuniyet yorumu) odaklanınca kaydırmayı klavye uyumlu kaydırıcıya bırakır', () => {
    focusInput(mockListTarget);
    renderWithTamagui(<AssistantMessageList bottomBarHeight={52} texts={DEFAULT_ASSISTANT_TEXTS} />);
    mockScrollToEnd.mockClear();

    act(() => keyboardDidShow?.());

    expect(mockScrollToEnd).not.toHaveBeenCalled();
  });

  it('müşteri eski mesajları okurken yazı kutusuna geçerse yeri bozulmaz', () => {
    focusInput(null);
    const { getByTestId } = renderWithTamagui(
      <AssistantMessageList bottomBarHeight={52} texts={DEFAULT_ASSISTANT_TEXTS} />,
    );
    act(() =>
      getByTestId('assistant-message-list').props.onScroll({
        nativeEvent: { contentOffset: { y: 0 }, contentSize: { height: 2000 }, layoutMeasurement: { height: 600 } },
      }),
    );
    mockScrollToEnd.mockClear();

    act(() => keyboardDidShow?.());

    expect(mockScrollToEnd).not.toHaveBeenCalled();
  });
});
