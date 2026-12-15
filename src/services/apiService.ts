import { Currency } from '../utils/workWorthLogic';

export interface CacheEntry {
  cacheKey: string;
  sourceApi: 'frankfurter' | 'eurostat';
  payloadJson: string;
  fetchedAt: string;
  expiresAt: string;
}

export interface CacheStorageAdapter {
  getCacheEntry(cacheKey: string): Promise<CacheEntry | null>;
  setCacheEntry(entry: CacheEntry): Promise<void>;
}

export interface ExchangeRateResult {
  rateToEur: number;
  isOfflineFallback: boolean;
  fetchedAt: string;
}

export interface PriceTrendResult {
  indexValue: number;
  period: string;
  isOfflineFallback: boolean;
}

const DEFAULT_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

export function isCacheValid(entry: CacheEntry | null, nowMs: number = Date.now()): boolean {
  if (!entry) {
    return false;
  }
  const expiresMs = Date.parse(entry.expiresAt);
  return Number.isFinite(expiresMs) && expiresMs > nowMs;
}

/**
 * Fetches currency conversion rate into EUR using Frankfurter API,
 * with SQLite/storage cache and safe offline fallback.
 */
export async function getRateToEur(
  currency: Currency,
  cacheAdapter?: CacheStorageAdapter
): Promise<ExchangeRateResult> {
  if (currency === 'EUR') {
    return {
      rateToEur: 1,
      isOfflineFallback: false,
      fetchedAt: new Date().toISOString(),
    };
  }

  const cacheKey = `fx_eur_${currency}`;
  const cached = cacheAdapter ? await cacheAdapter.getCacheEntry(cacheKey) : null;

  if (cached && isCacheValid(cached)) {
    const parsed = JSON.parse(cached.payloadJson) as { rateToEur: number };
    return {
      rateToEur: parsed.rateToEur,
      isOfflineFallback: false,
      fetchedAt: cached.fetchedAt,
    };
  }

  try {
    const url = `https://api.frankfurter.app/latest?from=${currency}&to=EUR`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Frankfurter HTTP ${response.status}`);
    }

    const data = (await response.json()) as { rates?: { EUR?: number } };
    const rateToEur = data.rates?.EUR;
    if (typeof rateToEur !== 'number' || rateToEur <= 0) {
      throw new Error('Invalid exchange rate payload');
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + DEFAULT_TTL_MS).toISOString();

    if (cacheAdapter) {
      await cacheAdapter.setCacheEntry({
        cacheKey,
        sourceApi: 'frankfurter',
        payloadJson: JSON.stringify({ rateToEur }),
        fetchedAt: now.toISOString(),
        expiresAt,
      });
    }

    return {
      rateToEur,
      isOfflineFallback: false,
      fetchedAt: now.toISOString(),
    };
  } catch {
    if (cached) {
      const parsed = JSON.parse(cached.payloadJson) as { rateToEur: number };
      return {
        rateToEur: parsed.rateToEur,
        isOfflineFallback: true,
        fetchedAt: cached.fetchedAt,
      };
    }

    const fallbackRates: Record<'USD' | 'GBP', number> = {
      USD: 0.92,
      GBP: 1.17,
    };

    return {
      rateToEur: fallbackRates[currency],
      isOfflineFallback: true,
      fetchedAt: new Date().toISOString(),
    };
  }
}

/**
 * Fetches reference HICP/price index data from Eurostat API,
 * using cache first and falling back cleanly when offline.
 */
export async function getEuroAreaPriceIndex(
  cacheAdapter?: CacheStorageAdapter
): Promise<PriceTrendResult> {
  const cacheKey = 'eurostat_hicp_ea';
  const cached = cacheAdapter ? await cacheAdapter.getCacheEntry(cacheKey) : null;

  if (cached && isCacheValid(cached)) {
    const parsed = JSON.parse(cached.payloadJson) as { indexValue: number; period: string };
    return {
      ...parsed,
      isOfflineFallback: false,
    };
  }

  try {
    const url =
      'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_manr?format=JSON&geo=EA&coicop=CP00';
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Eurostat HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      value?: Record<string, number>;
      dimension?: { time?: { category?: { index?: Record<string, number> } } };
    };

    const values = data.value ? Object.values(data.value) : [];
    const latestValue = values.length > 0 ? values[values.length - 1] : 2.4;

    const timeEntries = Object.entries(data.dimension?.time?.category?.index ?? {});
    timeEntries.sort((a, b) => b[1] - a[1]);
    const latestPeriod = timeEntries[0]?.[0] ?? 'latest';

    const now = new Date();
    const expiresAt = new Date(now.getTime() + DEFAULT_TTL_MS).toISOString();
    const payload = { indexValue: latestValue, period: latestPeriod };

    if (cacheAdapter) {
      await cacheAdapter.setCacheEntry({
        cacheKey,
        sourceApi: 'eurostat',
        payloadJson: JSON.stringify(payload),
        fetchedAt: now.toISOString(),
        expiresAt,
      });
    }

    return {
      ...payload,
      isOfflineFallback: false,
    };
  } catch {
    if (cached) {
      const parsed = JSON.parse(cached.payloadJson) as { indexValue: number; period: string };
      return {
        ...parsed,
        isOfflineFallback: true,
      };
    }

    return {
      indexValue: 2.4,
      period: 'fallback',
      isOfflineFallback: true,
    };
  }
}
