type AnimationFrameHost = Pick<typeof globalThis, 'cancelAnimationFrame' | 'requestAnimationFrame'>;

/**
 * Bekleyen animasyon karelerini test dosyası bitince iptal eder; tarayıcı da sayfa kapanırken aynısını
 * yapar.
 *
 * React Native'in Jest kurulumunda `requestAnimationFrame` gerçek bir zamanlayıcıdır ve kare
 * ateşlenirken `jest.now()` okur. Tamagui'nin giriş animasyonundan kalan bir kare dosya kapandıktan
 * sonra ateşlenirse Jest "environment has been torn down" der ve testler geçse bile çıkış kodunu 1
 * yapar.
 *
 * @returns Bekleyen kareleri iptal eden ve yenilerini almayan kapatma fonksiyonu.
 */
export function installAnimationFrameGuard(host: AnimationFrameHost = globalThis): () => void {
  const requestFrame = host.requestAnimationFrame;
  const cancelFrame = host.cancelAnimationFrame;
  const pendingFrames = new Set<number>();
  let isClosed = false;

  host.requestAnimationFrame = (callback) => {
    if (isClosed) return 0;

    const frame = requestFrame((time) => {
      pendingFrames.delete(frame);
      callback(time);
    });
    pendingFrames.add(frame);
    return frame;
  };

  host.cancelAnimationFrame = (frame) => {
    if (frame != null) pendingFrames.delete(frame);
    cancelFrame(frame);
  };

  return () => {
    isClosed = true;
    pendingFrames.forEach((frame) => cancelFrame(frame));
    pendingFrames.clear();
  };
}
