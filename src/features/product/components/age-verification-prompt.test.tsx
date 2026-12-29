import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { AgeVerificationPrompt } from './age-verification-prompt';

describe('AgeVerificationPrompt', () => {
  it.each(['light', 'dark'] as const)('asks the question and reports both answers in the %s theme', (theme) => {
    const onConfirm = jest.fn();
    const onReject = jest.fn();
    renderWithTamagui(<AgeVerificationPrompt onConfirm={onConfirm} onReject={onReject} />, theme);

    expect(screen.getByRole('heading', { name: '18 yaşından büyük müsünüz?' })).toBeTruthy();

    fireEvent.press(screen.getByRole('button', { name: 'Hayır' }));
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.press(screen.getByRole('button', { name: 'Evet' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onReject).toHaveBeenCalledTimes(1);
  });
});
