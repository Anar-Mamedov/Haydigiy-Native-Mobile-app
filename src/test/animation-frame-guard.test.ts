import { installAnimationFrameGuard } from './animation-frame-guard';

/** Karelerin ne zaman ateşleneceğini testin belirlediği sahte zamanlayıcı. */
function createFrameHost() {
  const frames = new Map<number, FrameRequestCallback>();
  let lastFrame = 0;

  return {
    cancelAnimationFrame: (frame?: number | null) => {
      if (frame != null) frames.delete(frame);
    },
    fireFrames: () => {
      const due = [...frames.values()];
      frames.clear();
      due.forEach((callback) => callback(16));
    },
    requestAnimationFrame: (callback: FrameRequestCallback) => {
      lastFrame += 1;
      frames.set(lastFrame, callback);
      return lastFrame;
    },
  };
}

describe('installAnimationFrameGuard', () => {
  it('still runs the frames requested while the test file is open', () => {
    const host = createFrameHost();
    const callback = jest.fn();
    installAnimationFrameGuard(host);

    host.requestAnimationFrame(callback);
    host.fireFrames();

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith(16);
  });

  it('still lets a component cancel its own frame', () => {
    const host = createFrameHost();
    const callback = jest.fn();
    installAnimationFrameGuard(host);

    host.cancelAnimationFrame(host.requestAnimationFrame(callback));
    host.fireFrames();

    expect(callback).not.toHaveBeenCalled();
  });

  it('cancels the pending frames once the test file closes', () => {
    const host = createFrameHost();
    const callback = jest.fn();
    const closeFrames = installAnimationFrameGuard(host);

    host.requestAnimationFrame(callback);
    closeFrames();
    host.fireFrames();

    expect(callback).not.toHaveBeenCalled();
  });

  it('takes no new frame after the test file closes', () => {
    const host = createFrameHost();
    const callback = jest.fn();
    const closeFrames = installAnimationFrameGuard(host);

    closeFrames();
    host.requestAnimationFrame(callback);
    host.fireFrames();

    expect(callback).not.toHaveBeenCalled();
  });
});
