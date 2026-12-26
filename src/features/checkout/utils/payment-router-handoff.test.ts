import {
  resolvePaymentRouterHandoff,
  resolvePreparedHandoff,
  toThreeDSPayload,
} from './payment-router-handoff';

const DIRECT_POST = {
  gateway: 'vakifbank',
  url: 'https://bank.example/3d',
  fields: { installmentCount: 3, paymentSystem: '', extra: null },
};

describe('resolvePaymentRouterHandoff', () => {
  it('throws the router message on an error status', () => {
    expect(() => resolvePaymentRouterHandoff({ status: 'error', message: 'Limit aşıldı.' }, 1)).toThrow(
      'Limit aşıldı.',
    );
  });

  // VakıfBank (taksit / Enpara) de 3DS sayfasını `threeDSHtmlContent` ile döner.
  it('returns the bank-hosted 3DS page', () => {
    expect(
      resolvePaymentRouterHandoff({ status: 'success', threeDSHtmlContent: '<form></form>' }, 1),
    ).toEqual({ kind: 'hosted-3ds', handoff: { kind: 'iyzico-html', html: '<form></form>' } });
  });

  it('throws when the 3DS page is announced but empty', () => {
    expect(() => resolvePaymentRouterHandoff({ threeDSHtmlContent: '' }, 1)).toThrow(
      'İyzico ödeme sayfası açılamadı.',
    );
  });

  it('maps the Garanti form fields', () => {
    const handoff = resolvePaymentRouterHandoff(
      {
        gateway_url: 'https://garanti.example/3d',
        fields: { secure3dhash: 'HASH', terminalid: 'T1', txnamount: '25000' },
      },
      1,
    );

    expect(handoff.kind).toBe('garanti-form');
    if (handoff.kind !== 'garanti-form') return;
    expect(handoff.form).toMatchObject({
      gatewayUrl: 'https://garanti.example/3d',
      hashedData: 'HASH',
      terminalId: 'T1',
      amount: '25000',
      installmentCount: 1,
    });
  });

  it('refuses an unsupported gateway', () => {
    expect(() => resolvePaymentRouterHandoff({ status: 'success', OrderNumber: '1' }, 1)).toThrow(
      'Bu ödeme için kart altyapısı şu an kullanılamıyor',
    );
  });

  it('prefers the direct post form over every other field', () => {
    expect(
      resolvePaymentRouterHandoff(
        {
          status: 'success',
          directPost: DIRECT_POST,
          threeDSHtmlContent: '<form></form>',
          gateway_url: 'https://garanti.example/3d',
        },
        1,
      ),
    ).toEqual({
      kind: 'direct-post',
      form: { url: 'https://bank.example/3d', fields: { installmentCount: '3' } },
    });
  });

  it('ignores an empty directPost and keeps the current flow', () => {
    expect(
      resolvePaymentRouterHandoff({ directPost: null, threeDSHtmlContent: '<form></form>' }, 1).kind,
    ).toBe('hosted-3ds');
  });

  it('shows the router error even when a form comes with it', () => {
    expect(() =>
      resolvePaymentRouterHandoff({ status: 'error', message: 'Limit aşıldı.', directPost: DIRECT_POST }, 1),
    ).toThrow('Limit aşıldı.');
  });
});

describe('resolvePreparedHandoff', () => {
  it.each(['http://bank.example/3d', 'javascript:alert(1)', '', undefined])(
    'refuses to post the card to %p',
    (url) => {
      expect(() => resolvePreparedHandoff({ directPost: { url, fields: {} } })).toThrow(
        'Banka ödeme adresi geçersiz.',
      );
    },
  );

  it('accepts a form without extra fields', () => {
    expect(resolvePreparedHandoff({ directPost: { url: 'https://bank.example/3d' } })).toEqual({
      kind: 'direct-post',
      form: { url: 'https://bank.example/3d', fields: {} },
    });
  });

  it('falls back to the bank-hosted page', () => {
    expect(resolvePreparedHandoff({ paymentPageUrl: 'https://pay.example' })).toEqual({
      kind: 'hosted-3ds',
      handoff: { kind: 'url', url: 'https://pay.example' },
    });
  });

  it('throws the backend message when there is nothing to open', () => {
    expect(() => resolvePreparedHandoff({ message: 'Kart reddedildi.' })).toThrow('Kart reddedildi.');
  });
});

describe('toThreeDSPayload', () => {
  const card = { number: '4111 1111 1111 1111', expiryMonth: '12', expiryYear: '30', cvv: '123', owner: 'A' };

  it('renders the direct post form and passes a hosted page through', () => {
    const payload = toThreeDSPayload(
      { kind: 'direct-post', form: { url: 'https://bank.example/3d', fields: {} } },
      card,
    );
    expect(payload).toEqual({
      kind: 'direct-post-form',
      html: expect.stringContaining('name="pan" value="4111111111111111"'),
    });

    const handoff = { kind: 'url', url: 'https://pay.example' } as const;
    expect(toThreeDSPayload({ kind: 'hosted-3ds', handoff }, card)).toBe(handoff);
  });
});
