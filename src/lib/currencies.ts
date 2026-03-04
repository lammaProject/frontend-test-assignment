export interface Currency {
  symbol: string;
  name: string;
  coinGeckoId: string;
  decimals: number;
}

export const SUPPORTED_CURRENCIES: Currency[] = [
  { symbol: 'USDT', name: 'Tether', coinGeckoId: 'tether', decimals: 6 },
  { symbol: 'USDC', name: 'USD Coin', coinGeckoId: 'usd-coin', decimals: 6 },
  { symbol: 'ETH', name: 'Ethereum', coinGeckoId: 'ethereum', decimals: 18 },
  { symbol: 'BTC', name: 'Bitcoin', coinGeckoId: 'bitcoin', decimals: 8 },
];

export const CURRENCY_SYMBOLS = SUPPORTED_CURRENCIES.map((c) => c.symbol);

export type CurrencyRates = Record<(typeof SUPPORTED_CURRENCIES)[number]['symbol'], string>;

export async function fetchRates(): Promise<CurrencyRates> {
  const ids = SUPPORTED_CURRENCIES.map((c) => c.coinGeckoId).join(',');
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`;

  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error('Failed to fetch rates from CoinGecko');

  const data = await res.json();

  const rates: CurrencyRates = {};
  for (const currency of SUPPORTED_CURRENCIES) {
    rates[currency.symbol] = data[currency.coinGeckoId]?.usd + ' USD' || 0 + ' USD';
  }
  return rates;
}
