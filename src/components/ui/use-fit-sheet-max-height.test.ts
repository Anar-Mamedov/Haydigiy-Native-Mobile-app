import { getFitSheetMaxHeight } from './use-fit-sheet-max-height';

describe('getFitSheetMaxHeight', () => {
  it('keeps the sheet below the status bar on notched iPhones', () => {
    // iPhone 15 Pro: 852 pt window, 59 pt top inset.
    const maxHeight = getFitSheetMaxHeight(852, 59);

    expect(maxHeight).toBeLessThanOrEqual(852 - 59);
    expect(maxHeight).toBe(781);
  });

  it('caps the sheet at 92% of the window when the top inset is small', () => {
    expect(getFitSheetMaxHeight(667, 20)).toBe(Math.round(667 * 0.92));
  });

  it('fits the lifted sheet between the status bar and an open keyboard', () => {
    // iPhone 17: 874 pt window, 62 pt top inset, 336 pt keyboard.
    const maxHeight = getFitSheetMaxHeight(874, 62, 336);

    expect(maxHeight).toBe(874 - 62 - 12 - 336);
    // Lifted by the keyboard height, the frame top stays below the status bar.
    expect(874 - 336 - maxHeight).toBeGreaterThanOrEqual(62);
  });

  it('ignores a closed keyboard', () => {
    expect(getFitSheetMaxHeight(874, 62, 0)).toBe(getFitSheetMaxHeight(874, 62));
  });
});
