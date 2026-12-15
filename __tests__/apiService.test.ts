import {
  CacheEntry,
  CacheStorageAdapter,
  getRateToEur,
  isCacheValid,
} from '../src/services/apiService';

describe('apiService cache and fallback', () => {
  test('validates cache expiration timestamps accurately', () => {
    const now = Date.parse('2026-05-01T12:00:00.000Z');
    const validEntry: CacheEntry = {
      cacheKey: 'fx_eur_USD',
      sourceApi: 'frankfurter',
      payloadJson: JSON.stringify({ rateToEur: 0.92 }),
      fetchedAt: '2026-05-01T10:00:00.000Z',
      expiresAt: '2026-05-01T16:00:00.000Z',
    };
    const expiredEntry: CacheEntry = {
      ...validEntry,
      expiresAt: '2026-05-01T11:00:00.000Z',
    };

    expect(isCacheValid(validEntry, now)).toBe(true);
    expect(isCacheValid(expiredEntry, now)).toBe(false);
    expect(isCacheValid(null, now)).toBe(false);
  });

  test('returns 1 for EUR without requiring external network call', async () => {
    const result = await getRateToEur('EUR');
    expect(result.rateToEur).toBe(1);
    expect(result.isOfflineFallback).toBe(false);
  });

  test('uses cached rate when valid cache entry exists', async () => {
    const futureExpiry = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const mockCache: CacheStorageAdapter = {
      getCacheEntry: async () => ({
        cacheKey: 'fx_eur_USD',
        sourceApi: 'frankfurter',
        payloadJson: JSON.stringify({ rateToEur: 0.915 }),
        fetchedAt: new Date().toISOString(),
        expiresAt: futureExpiry,
      }),
      setCacheEntry: async () => undefined,
    };

    const result = await getRateToEur('USD', mockCache);
    expect(result.rateToEur).toBe(0.915);
    expect(result.isOfflineFallback).toBe(false);
  });
});
