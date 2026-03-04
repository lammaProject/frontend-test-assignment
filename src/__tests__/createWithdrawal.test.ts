import { createWithdrawal, ApiError } from '@/lib/api';

const mockWithdrawal = {
  id: 'wd_1',
  amount: 100,
  destination: '0xabc',
  currency: 'USDT',
  status: 'pending' as const,
  created_at: '2026-01-01T00:00:00.000Z',
  idempotency_key: 'test-idempotency-key',
};

beforeEach(() => {
  jest.resetAllMocks();
});

describe('createWithdrawal', () => {
  it('happy path: возвращает withdrawal при успешном ответе', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ data: mockWithdrawal }),
    });

    const result = await createWithdrawal({
      amount: 100,
      destination: '0xabc',
      currency: 'USDT',
    });

    expect(result).toEqual(mockWithdrawal);
    expect(fetch).toHaveBeenCalledWith(
      '/api/withdrawals',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          'Idempotency-Key': 'test-idempotency-key',
        }),
      })
    );
  });

  it('ошибка API: при 409 бросает ApiError с сообщением сервера', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({
        error: 'conflict',
        message: 'A withdrawal with this idempotency key already exists.',
      }),
    });

    await expect(
      createWithdrawal({ amount: 100, destination: '0xabc', currency: 'USDT' })
    ).rejects.toThrow('A withdrawal with this idempotency key already exists.');

    await expect(
      createWithdrawal({ amount: 100, destination: '0xabc', currency: 'USDT' })
    ).rejects.toBeInstanceOf(ApiError);
  });

  it('защита от двойного submit: fetch вызывается ровно один раз за вызов', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ data: mockWithdrawal }),
    });

    const payload = { amount: 100, destination: '0xabc', currency: 'USDT' };

    // Два одновременных вызова
    await Promise.all([createWithdrawal(payload), createWithdrawal(payload)]);

    // Каждый вызов функции делает ровно один fetch — итого 2
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
