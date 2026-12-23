import { apiClient } from '@/lib/axios';
import { getPaymentTypesDto } from './payment-type.service';

jest.mock('@/lib/axios', () => ({ apiClient: { get: jest.fn() } }));
jest.mock('@/lib/env', () => ({ appEnv: { apiBaseUrl: 'https://api.test' } }));

const get = apiClient.get as jest.Mock;

describe('getPaymentTypesDto', () => {
  it('returns the methods with the cash-on-delivery restriction message', async () => {
    get.mockResolvedValue({ data: { status: true, data: [{ id: 1 }], cod_restriction_message: 'Kapalı' } });

    await expect(getPaymentTypesDto()).resolves.toEqual({
      types: [{ id: 1 }],
      cod_restriction_message: 'Kapalı',
    });
  });

  it('falls back to no methods and no restriction when the fields are missing', async () => {
    get.mockResolvedValue({ data: {} });

    await expect(getPaymentTypesDto()).resolves.toEqual({ types: [], cod_restriction_message: null });
  });
});
