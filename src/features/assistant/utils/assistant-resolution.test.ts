import type { AssistantLinkButtonBlock } from '@/types/assistant.types';
import {
  operationRatingIdFromError,
  operationTargetFromBlocks,
  outcomeFromStatus,
  parseOperationRatingId,
  parseResolutionOffer,
  ratingBody,
} from './assistant-resolution';

const ID = '550e8400-e29b-41d4-a716-446655440000';

const link = (kind: string, desktop: string, mobile: string): AssistantLinkButtonBlock => ({
  type: 'link_button',
  id: 'l1',
  label: 'Sayfaya git',
  kind,
  href: { desktop, mobile },
});

describe('parseResolutionOffer', () => {
  it('yalnız geçerli kimlik ve bilinen tür kabul edilir', () => {
    expect(parseResolutionOffer({ id: ID, kind: 'question' })).toEqual({ id: ID, kind: 'question' });
    expect(parseResolutionOffer({ id: ID, kind: 'support', extra: true })).toEqual({ id: ID, kind: 'support' });
    expect(parseResolutionOffer({ id: ID, kind: 'operation' })).toEqual({ id: ID, kind: 'operation' });
  });

  it.each([undefined, null, 'x', [], { id: ID }, { id: ID, kind: 'rating' }, { id: 'abc', kind: 'question' }])(
    'alan yoksa ya da bozuksa null döner (%p)',
    (value) => {
      expect(parseResolutionOffer(value)).toBeNull();
    },
  );
});

describe('parseOperationRatingId', () => {
  it('başarı ve hata (422/500) cevabından yalnız rating türünü okur', () => {
    expect(parseOperationRatingId({ success: true, assistant_resolution: { id: ID, kind: 'rating' } })).toBe(ID);
    expect(parseOperationRatingId({ success: true })).toBeNull();
    expect(parseOperationRatingId({ assistant_resolution: { id: ID, kind: 'question' } })).toBeNull();
    expect(
      operationRatingIdFromError({
        response: { status: 422, data: { code: 'customer_cancellation_requires_control', assistant_resolution: { id: ID, kind: 'rating' } } },
      }),
    ).toBe(ID);
    expect(operationRatingIdFromError(new Error('Network Error'))).toBeNull();
  });
});

describe('operationTargetFromBlocks', () => {
  it('iade/iptal düğmesinin mobil adresinden işlem türünü ve sipariş no çıkarır', () => {
    expect(
      operationTargetFromBlocks([link('iade', '/hesabim/iade-olustur/123?urun=8', '/m/hesabim/iade-olustur/123?urun=8')]),
    ).toEqual({ topic: 'iade', orderId: 123 });
    expect(operationTargetFromBlocks([link('iptal', '/hesabim/siparis-iptal/77', '/m/siparis-iptal/77')])).toEqual({
      topic: 'iptal',
      orderId: 77,
    });
  });

  it('tür ile adres uyuşmazsa ya da düğme başka sayfaya giderse yok sayılır', () => {
    expect(operationTargetFromBlocks([link('iptal', '/hesabim/iade-olustur/5', '/m/hesabim/iade-olustur/5')])).toBeNull();
    expect(operationTargetFromBlocks([link('siparis', '/hesabim/siparislerim/5', '/m/hesabim/siparislerim/5')])).toBeNull();
    expect(operationTargetFromBlocks([])).toBeNull();
  });
});

describe('outcomeFromStatus', () => {
  it('HTTP durumlarını kart sonucuna eşler', () => {
    expect(outcomeFromStatus(204)).toBe('ok');
    expect(outcomeFromStatus(409)).toBe('conflict');
    [401, 403, 404].forEach((status) => expect(outcomeFromStatus(status)).toBe('gone'));
    [0, 422, 429, 500].forEach((status) => expect(outcomeFromStatus(status)).toBe('error'));
  });
});

describe('ratingBody', () => {
  it('boş yorumu atlar, yorumu 200 karakterle ve puanı 1–5 ile sınırlar', () => {
    expect(ratingBody(ID, { stars: 5, comment: ' Teşekkürler ' })).toEqual({ id: ID, action: 'rating', stars: 5, comment: 'Teşekkürler' });
    expect(ratingBody(ID, { stars: 3, comment: '   ' })).toEqual({ id: ID, action: 'rating', stars: 3 });
    expect((ratingBody(ID, { stars: 4, comment: 'a'.repeat(250) }).comment as string).length).toBe(200);
    expect(ratingBody(ID, { stars: 9, comment: '' }).stars).toBe(5);
  });
});
