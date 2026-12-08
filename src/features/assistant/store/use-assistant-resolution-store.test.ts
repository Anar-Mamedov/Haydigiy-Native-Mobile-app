import type { AssistantLinkButtonBlock } from '@/types/assistant.types';
import {
  getOperationResolutionId,
  isOperationRatingClosed,
  rememberOperationResolution,
  useAssistantResolutionStore,
} from './use-assistant-resolution-store';

const ID = '550e8400-e29b-41d4-a716-446655440000';
const OTHER = '7d3f0c1e-9a4b-4c2d-8e5f-0a1b2c3d4e5f';
const DAY = 24 * 60 * 60 * 1000;

const cancelLink = (orderId: number): AssistantLinkButtonBlock => ({
  type: 'link_button',
  id: 'l1',
  label: 'İptal sayfasına git',
  kind: 'iptal',
  href: { desktop: `/hesabim/siparis-iptal/${orderId}`, mobile: `/m/siparis-iptal/${orderId}` },
});

beforeEach(() => useAssistantResolutionStore.getState().reset());

describe('işlem bağlamı', () => {
  it('kimlik yalnız aynı işlem türü ve siparişte döner', () => {
    rememberOperationResolution(ID, [cancelLink(123)], 1_000);
    expect(getOperationResolutionId('iptal', 123, 2_000)).toBe(ID);
    expect(getOperationResolutionId('iptal', '123', 2_000)).toBe(ID);
    expect(getOperationResolutionId('iade', 123, 2_000)).toBeNull();
    expect(getOperationResolutionId('iptal', 124, 2_000)).toBeNull();
  });

  it('aynı işlemde en yeni kimlik geçerli; bir günden eski bağlam kullanılmaz', () => {
    rememberOperationResolution(ID, [cancelLink(9)], 1_000);
    rememberOperationResolution(OTHER, [cancelLink(9)], 2_000);
    expect(getOperationResolutionId('iptal', 9, 3_000)).toBe(OTHER);
    expect(getOperationResolutionId('iptal', 9, 2_000 + DAY)).toBeNull();
  });

  it('iade/iptal düğmesi olmayan cevapta hiçbir şey saklanmaz', () => {
    rememberOperationResolution(ID, [{ type: 'text', id: 't', text: 'Merhaba' }]);
    expect(useAssistantResolutionStore.getState().operations).toEqual([]);
  });
});

describe('kart durumu', () => {
  it('kapatılan işlem kartı kaydedilir; gösterim olayı kimlik başına bir kez', () => {
    expect(isOperationRatingClosed(ID)).toBe(false);
    useAssistantResolutionStore.getState().closeOperationRating(ID);
    expect(isOperationRatingClosed(ID)).toBe(true);
    expect(isOperationRatingClosed(OTHER)).toBe(false);

    const { claimOnce } = useAssistantResolutionStore.getState();
    expect(claimOnce(`chat:shown:${ID}`)).toBe(true);
    expect(useAssistantResolutionStore.getState().claimOnce(`chat:shown:${ID}`)).toBe(false);
  });
});
