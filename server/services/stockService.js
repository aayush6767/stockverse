import axios from "axios";
import NodeCache from "node-cache";

const cache = new NodeCache({ stdTTL: 60 }); // 60s cache

const FINNHUB_BASE = "https://finnhub.io/api/v1";
const ALPHA_VANTAGE_BASE = "https://www.alphavantage.co/query";

export const getQuote = async (symbol) => {
  const cacheKey = `quote_${symbol}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const { data } = await axios.get(`${FINNHUB_BASE}/quote`, {
      params: { symbol, token: process.env.FINNHUB_API_KEY },
    });
    // data: { c: current, d: change, dp: percent change, h: high, l: low, o: open, pc: previous close }
    const result = {
      symbol,
      price: data.c,
      change: data.d,
      changePercent: data.dp,
      high: data.h,
      low: data.l,
      open: data.o,
      prevClose: data.pc,
    };
    cache.set(cacheKey, result);
    return result;
  } catch (err) {
    throw new Error("Failed to fetch quote");
  }
};

export const searchStocks = async (query) => {
  const cacheKey = `search_${query}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const { data } = await axios.get(`${FINNHUB_BASE}/search`, {
      params: { q: query, token: process.env.FINNHUB_API_KEY },
    });
    const results = (data.result || [])
      .filter((r) => r.type === "Common Stock")
      .slice(0, 10)
      .map((r) => ({
        symbol: r.symbol,
        name: r.description,
      }));
    cache.set(cacheKey, results, 300);
    return results;
  } catch (err) {
    throw new Error("Search failed");
  }
};

export const getCompanyProfile = async (symbol) => {
  const cacheKey = `profile_${symbol}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const { data } = await axios.get(`${FINNHUB_BASE}/stock/profile2`, {
      params: { symbol, token: process.env.FINNHUB_API_KEY },
    });
    cache.set(cacheKey, data, 3600);
    return data;
  } catch (err) {
    throw new Error("Failed to fetch company profile");
  }
};

const YAHOO_CHART_BASE = "https://query1.finance.yahoo.com/v8/finance/chart";

const normalizeCandles = (rows) => {
  const byDate = new Map();
  for (const row of rows) {
    if (
      row?.date &&
      Number.isFinite(row.open) &&
      Number.isFinite(row.high) &&
      Number.isFinite(row.low) &&
      Number.isFinite(row.close)
    ) {
      byDate.set(row.date, {
        date: row.date,
        open: row.open,
        high: row.high,
        low: row.low,
        close: row.close,
        volume: Number.isFinite(row.volume) ? row.volume : 0,
      });
    }
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
};

const getHistoricalDataFromAlphaVantage = async (symbol, interval = "daily") => {
  const configMap = {
    daily: { func: "TIME_SERIES_DAILY", seriesKey: "Time Series (Daily)" },
    weekly: { func: "TIME_SERIES_WEEKLY", seriesKey: "Weekly Time Series" },
    monthly: { func: "TIME_SERIES_MONTHLY", seriesKey: "Monthly Time Series" },
  };
  const { func, seriesKey } = configMap[interval] || configMap.daily;

  const { data } = await axios.get(ALPHA_VANTAGE_BASE, {
    params: {
      function: func,
      symbol,
      apikey: process.env.ALPHA_VANTAGE_KEY,
      outputsize: "compact",
    },
    timeout: 8000,
  });

  const timeSeries = data?.[seriesKey];
  if (!timeSeries) return [];

  const rows = Object.entries(timeSeries)
    .slice(0, 120)
    .map(([date, values]) => ({
      date,
      open: parseFloat(values["1. open"]),
      high: parseFloat(values["2. high"]),
      low: parseFloat(values["3. low"]),
      close: parseFloat(values["4. close"]),
      volume: parseInt(values["5. volume"], 10),
    }));

  return normalizeCandles(rows);
};

const getHistoricalDataFromYahoo = async (symbol, interval = "daily") => {
  const paramMap = {
    daily: { yfInterval: "1d", range: "6mo" },
    weekly: { yfInterval: "1wk", range: "3y" },
    monthly: { yfInterval: "1mo", range: "10y" },
  };
  const { yfInterval, range } = paramMap[interval] || paramMap.daily;

  const { data } = await axios.get(
    `${YAHOO_CHART_BASE}/${encodeURIComponent(symbol)}`,
    {
      params: { interval: yfInterval, range },
      headers: { "User-Agent": "Mozilla/5.0" },
      timeout: 8000,
    }
  );

  const chartResult = data?.chart?.result?.[0];
  const timestamps = chartResult?.timestamp;
  const quote = chartResult?.indicators?.quote?.[0];
  if (!Array.isArray(timestamps) || !quote) return [];

  const rows = timestamps.map((ts, i) => ({
    date: new Date(ts * 1000).toISOString().slice(0, 10),
    open: Number(quote.open?.[i]),
    high: Number(quote.high?.[i]),
    low: Number(quote.low?.[i]),
    close: Number(quote.close?.[i]),
    volume: Number(quote.volume?.[i] || 0),
  }));

  return normalizeCandles(rows);
};

export const getHistoricalData = async (symbol, interval = "daily") => {
  const cacheKey = `history_${symbol}_${interval}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const providers = [
    process.env.ALPHA_VANTAGE_KEY
      ? () => getHistoricalDataFromAlphaVantage(symbol, interval)
      : null,
    () => getHistoricalDataFromYahoo(symbol, interval),
    process.env.FINNHUB_API_KEY
      ? () => getHistoricalDataFromFinnhub(symbol, interval)
      : null,
  ].filter(Boolean);

  for (const fetchCandles of providers) {
    try {
      const result = await fetchCandles();
      if (Array.isArray(result) && result.length > 0) {
        cache.set(cacheKey, result, 900);
        return result;
      }
    } catch {
      // Try next configured provider
    }
  }

  throw new Error("Failed to fetch historical data");
};

const getHistoricalDataFromFinnhub = async (symbol, interval = "daily") => {
  const resolution = interval === "weekly" ? "W" : interval === "monthly" ? "M" : "D";
  const now = Math.floor(Date.now() / 1000);
  const daysBack =
    interval === "monthly" ? 3650 : interval === "weekly" ? 3 * 365 : 200;
  const from = now - daysBack * 86400;

  const { data } = await axios.get(`${FINNHUB_BASE}/stock/candle`, {
    params: {
      symbol,
      resolution,
      from,
      to: now,
      token: process.env.FINNHUB_API_KEY,
    },
    timeout: 8000,
  });

  if (!data || data.s !== "ok" || !Array.isArray(data.t)) {
    return [];
  }

  const rows = data.t.map((ts, i) => ({
    date: new Date(ts * 1000).toISOString().slice(0, 10),
    open: Number(data.o?.[i]),
    high: Number(data.h?.[i]),
    low: Number(data.l?.[i]),
    close: Number(data.c?.[i]),
    volume: Number(data.v?.[i] || 0),
  }));

  return normalizeCandles(rows);
};

export const getMarketNews = async (category = "general") => {
  const cacheKey = `news_${category}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const { data } = await axios.get(`${FINNHUB_BASE}/news`, {
      params: { category, token: process.env.FINNHUB_API_KEY },
    });
    const results = data.slice(0, 20);
    cache.set(cacheKey, results, 300);
    return results;
  } catch (err) {
    throw new Error("Failed to fetch news");
  }
};

export const getCompanyNews = async (symbol) => {
  const cacheKey = `companynews_${symbol}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const today = new Date().toISOString().split("T")[0];
  const lastWeek = new Date(Date.now() - 7 * 86400000)
    .toISOString()
    .split("T")[0];

  try {
    const { data } = await axios.get(`${FINNHUB_BASE}/company-news`, {
      params: {
        symbol,
        from: lastWeek,
        to: today,
        token: process.env.FINNHUB_API_KEY,
      },
    });
    const results = data.slice(0, 15);
    cache.set(cacheKey, results, 300);
    return results;
  } catch (err) {
    throw new Error("Failed to fetch company news");
  }
};

export const getTrendingStocks = async () => {
  // Use a predefined list of popular stocks and fetch their quotes
  const symbols = [
    "AAPL",
    "GOOGL",
    "MSFT",
    "AMZN",
    "TSLA",
    "META",
    "NVDA",
    "NFLX",
    "AMD",
    "DIS",
    "BA",
    "JPM",
  ];
  const quotes = await Promise.allSettled(
    symbols.map((s) => getQuote(s))
  );
  return quotes
    .filter((q) => q.status === "fulfilled" && q.value.price > 0)
    .map((q) => q.value);
};

export const getMarketStatus = async () => {
  try {
    const { data } = await axios.get(
      `${FINNHUB_BASE}/stock/market-status`,
      {
        params: { exchange: "US", token: process.env.FINNHUB_API_KEY },
      }
    );
    return data;
  } catch {
    return { isOpen: false };
  }
};