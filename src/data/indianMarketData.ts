import { CandlePoint, DepthLevel, IpoListing, MarketIndex, MutualFund, Stock, Timeframe } from '../types/market';

export const INITIAL_INDICES: MarketIndex[] = [
  { id: 'NIFTY50', name: 'NIFTY 50', value: 24612.35, prevClose: 24446.15, high: 24658.4, low: 24482.1 },
  { id: 'SENSEX', name: 'SENSEX', value: 81148.9, prevClose: 80656.8, high: 81294.2, low: 80710.5 },
  { id: 'BANKNIFTY', name: 'BANK NIFTY', value: 52410.15, prevClose: 51973.45, high: 52540.0, low: 52012.3 },
  { id: 'INDIAVIX', name: 'INDIA VIX', value: 13.42, prevClose: 13.71, high: 13.95, low: 13.28 },
];

export const INITIAL_STOCKS: Stock[] = [
  {
    symbol: 'RELIANCE',
    name: 'Reliance Industries Ltd',
    exchange: 'NSE',
    sector: 'Energy & Telecom',
    ltp: 1318.45,
    prevClose: 1299.8,
    open: 1304.0,
    high: 1324.9,
    low: 1297.2,
    week52High: 1608.8,
    week52Low: 1193.35,
    volume: 11482910,
    marketCapCr: 1784200,
    pe: 25.4,
    pb: 2.18,
    roe: 9.8,
    divYield: 0.38,
    lotSize: 500,
  },
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services',
    exchange: 'NSE',
    sector: 'IT Services',
    ltp: 4286.6,
    prevClose: 4241.1,
    open: 4248.0,
    high: 4302.5,
    low: 4236.4,
    week52High: 4592.25,
    week52Low: 3591.5,
    volume: 2348190,
    marketCapCr: 1551100,
    pe: 31.2,
    pb: 15.8,
    roe: 51.4,
    divYield: 1.32,
    lotSize: 175,
  },
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd',
    exchange: 'NSE',
    sector: 'Private Banking',
    ltp: 1784.2,
    prevClose: 1768.9,
    open: 1771.0,
    high: 1791.4,
    low: 1765.3,
    week52High: 1880.0,
    week52Low: 1363.55,
    volume: 14820400,
    marketCapCr: 1359400,
    pe: 19.6,
    pb: 2.84,
    roe: 16.4,
    divYield: 1.09,
    lotSize: 550,
  },
  {
    symbol: 'INFY',
    name: 'Infosys Ltd',
    exchange: 'NSE',
    sector: 'IT Services',
    ltp: 1912.75,
    prevClose: 1889.4,
    open: 1894.5,
    high: 1921.0,
    low: 1888.2,
    week52High: 2006.45,
    week52Low: 1358.35,
    volume: 6412300,
    marketCapCr: 794100,
    pe: 28.9,
    pb: 8.7,
    roe: 31.8,
    divYield: 2.04,
    lotSize: 400,
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Ltd',
    exchange: 'NSE',
    sector: 'Private Banking',
    ltp: 1326.9,
    prevClose: 1314.25,
    open: 1317.0,
    high: 1332.8,
    low: 1311.5,
    week52High: 1362.35,
    week52Low: 985.5,
    volume: 12194500,
    marketCapCr: 935800,
    pe: 20.1,
    pb: 3.45,
    roe: 18.7,
    divYield: 0.75,
    lotSize: 700,
  },
  {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Ltd',
    exchange: 'NSE',
    sector: 'Automobiles',
    ltp: 824.35,
    prevClose: 836.8,
    open: 835.0,
    high: 839.4,
    low: 820.15,
    week52High: 1179.0,
    week52Low: 765.4,
    volume: 16920300,
    marketCapCr: 303400,
    pe: 9.8,
    pb: 3.12,
    roe: 28.4,
    divYield: 0.73,
    lotSize: 550,
  },
  {
    symbol: 'BHARTIARTL',
    name: 'Bharti Airtel Ltd',
    exchange: 'NSE',
    sector: 'Telecom',
    ltp: 1648.5,
    prevClose: 1621.75,
    open: 1626.0,
    high: 1656.2,
    low: 1622.1,
    week52High: 1779.0,
    week52Low: 988.4,
    volume: 5912400,
    marketCapCr: 938900,
    pe: 68.4,
    pb: 10.6,
    roe: 14.2,
    divYield: 0.48,
    lotSize: 475,
  },
  {
    symbol: 'SBIN',
    name: 'State Bank of India',
    exchange: 'NSE',
    sector: 'Public Banking',
    ltp: 856.15,
    prevClose: 848.6,
    open: 850.0,
    high: 861.4,
    low: 846.8,
    week52High: 912.0,
    week52Low: 600.65,
    volume: 15810200,
    marketCapCr: 764200,
    pe: 10.8,
    pb: 1.88,
    roe: 19.1,
    divYield: 1.6,
    lotSize: 750,
  },
  {
    symbol: 'ITC',
    name: 'ITC Ltd',
    exchange: 'NSE',
    sector: 'FMCG',
    ltp: 476.85,
    prevClose: 479.2,
    open: 479.5,
    high: 481.2,
    low: 474.9,
    week52High: 528.5,
    week52Low: 399.35,
    volume: 9842100,
    marketCapCr: 596300,
    pe: 28.6,
    pb: 8.1,
    roe: 28.2,
    divYield: 2.88,
    lotSize: 1600,
  },
  {
    symbol: 'LT',
    name: 'Larsen & Toubro Ltd',
    exchange: 'NSE',
    sector: 'Infrastructure',
    ltp: 3742.4,
    prevClose: 3698.0,
    open: 3705.0,
    high: 3761.0,
    low: 3694.5,
    week52High: 3963.5,
    week52Low: 3175.0,
    volume: 1924300,
    marketCapCr: 514600,
    pe: 37.8,
    pb: 5.9,
    roe: 15.6,
    divYield: 0.75,
    lotSize: 150,
  },
  {
    symbol: 'BAJFINANCE',
    name: 'Bajaj Finance Ltd',
    exchange: 'NSE',
    sector: 'NBFC & Lending',
    ltp: 7142.8,
    prevClose: 7064.5,
    open: 7080.0,
    high: 7185.0,
    low: 7058.2,
    week52High: 7829.0,
    week52Low: 6187.8,
    volume: 1120400,
    marketCapCr: 442100,
    pe: 29.4,
    pb: 5.5,
    roe: 21.8,
    divYield: 0.5,
    lotSize: 125,
  },
  {
    symbol: 'SUNPHARMA',
    name: 'Sun Pharmaceutical Ind.',
    exchange: 'NSE',
    sector: 'Pharma',
    ltp: 1842.6,
    prevClose: 1854.3,
    open: 1852.0,
    high: 1861.4,
    low: 1835.0,
    week52High: 1960.35,
    week52Low: 1208.55,
    volume: 2145900,
    marketCapCr: 442000,
    pe: 41.2,
    pb: 6.7,
    roe: 16.9,
    divYield: 0.73,
    lotSize: 350,
  },
  {
    symbol: 'MARUTI',
    name: 'Maruti Suzuki India Ltd',
    exchange: 'NSE',
    sector: 'Automobiles',
    ltp: 11486.0,
    prevClose: 11392.4,
    open: 11410.0,
    high: 11540.0,
    low: 11365.0,
    week52High: 13680.0,
    week52Low: 9832.0,
    volume: 428100,
    marketCapCr: 361100,
    pe: 25.1,
    pb: 4.2,
    roe: 17.2,
    divYield: 1.09,
    lotSize: 50,
  },
  {
    symbol: 'WIPRO',
    name: 'Wipro Ltd',
    exchange: 'NSE',
    sector: 'IT Services',
    ltp: 298.45,
    prevClose: 294.1,
    open: 295.0,
    high: 301.2,
    low: 293.8,
    week52High: 313.8,
    week52Low: 208.4,
    volume: 11450000,
    marketCapCr: 312400,
    pe: 25.8,
    pb: 3.9,
    roe: 15.1,
    divYield: 0.34,
    lotSize: 1500,
  },
];

export const DEFAULT_WATCHLIST_1 = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'TATAMOTORS', 'SBIN', 'BHARTIARTL', 'ITC'];
export const DEFAULT_WATCHLIST_2 = ['ICICIBANK', 'LT', 'BAJFINANCE', 'SUNPHARMA', 'MARUTI', 'WIPRO'];

export const MUTUAL_FUNDS: MutualFund[] = [
  {
    id: 'ppfas-flexi',
    name: 'Parag Parikh Flexi Cap Direct Growth',
    amc: 'PPFAS Mutual Fund',
    category: 'Flexi Cap',
    nav: 86.42,
    cagr1Y: 26.8,
    cagr3Y: 21.4,
    cagr5Y: 24.9,
    minSip: 1000,
    expenseRatio: 0.63,
    risk: 'Very High',
    aumCr: 82410,
  },
  {
    id: 'quant-small',
    name: 'Quant Small Cap Direct Plan Growth',
    amc: 'Quant Mutual Fund',
    category: 'Small Cap',
    nav: 278.15,
    cagr1Y: 31.4,
    cagr3Y: 28.9,
    cagr5Y: 41.2,
    minSip: 1000,
    expenseRatio: 0.64,
    risk: 'Very High',
    aumCr: 26840,
  },
  {
    id: 'hdfc-midcap',
    name: 'HDFC Mid-Cap Opportunities Direct',
    amc: 'HDFC Mutual Fund',
    category: 'Mid Cap',
    nav: 196.74,
    cagr1Y: 29.2,
    cagr3Y: 27.1,
    cagr5Y: 29.8,
    minSip: 500,
    expenseRatio: 0.76,
    risk: 'Very High',
    aumCr: 74920,
  },
  {
    id: 'sbi-nifty50',
    name: 'SBI Nifty Index Direct Plan Growth',
    amc: 'SBI Mutual Fund',
    category: 'Index',
    nav: 221.38,
    cagr1Y: 18.4,
    cagr3Y: 14.9,
    cagr5Y: 16.8,
    minSip: 500,
    expenseRatio: 0.18,
    risk: 'High',
    aumCr: 9120,
  },
  {
    id: 'mirae-elss',
    name: 'Mirae Asset ELSS Tax Saver Direct',
    amc: 'Mirae Asset MF',
    category: 'ELSS Tax Saver',
    nav: 51.84,
    cagr1Y: 23.6,
    cagr3Y: 17.8,
    cagr5Y: 21.5,
    minSip: 500,
    expenseRatio: 0.59,
    risk: 'Very High',
    aumCr: 24800,
  },
  {
    id: 'nippon-large',
    name: 'Nippon India Large Cap Direct Growth',
    amc: 'Nippon India MF',
    category: 'Large Cap',
    nav: 94.16,
    cagr1Y: 22.9,
    cagr3Y: 20.6,
    cagr5Y: 20.9,
    minSip: 100,
    expenseRatio: 0.74,
    risk: 'High',
    aumCr: 34120,
  },
];

export const IPO_LISTINGS: IpoListing[] = [
  {
    id: 'ntpc-green-ipo',
    companyName: 'NTPC Green Energy Ltd',
    sector: 'Renewable Power',
    status: 'OPEN',
    minPrice: 102,
    maxPrice: 108,
    lotSize: 138,
    issueSizeCr: 10000,
    subscriptionX: 5.42,
    openDate: '05 Dec 2026',
    closeDate: '09 Dec 2026',
    gmpEstimate: '+₹16 (+14.8%)',
  },
  {
    id: 'vishal-megamart-ipo',
    companyName: 'Vishal Mega Mart Ltd',
    sector: 'Value Retail',
    status: 'OPEN',
    minPrice: 74,
    maxPrice: 78,
    lotSize: 190,
    issueSizeCr: 8000,
    subscriptionX: 8.15,
    openDate: '07 Dec 2026',
    closeDate: '11 Dec 2026',
    gmpEstimate: '+₹21 (+26.9%)',
  },
  {
    id: 'ather-energy-ipo',
    companyName: 'Ather Energy Ltd',
    sector: 'EV Mobility',
    status: 'UPCOMING',
    minPrice: 304,
    maxPrice: 321,
    lotSize: 46,
    issueSizeCr: 3100,
    subscriptionX: 0,
    openDate: '14 Dec 2026',
    closeDate: '18 Dec 2026',
    gmpEstimate: '+₹42 (+13.1%)',
  },
  {
    id: 'hexaware-tech-ipo',
    companyName: 'Hexaware Technologies Ltd',
    sector: 'Enterprise IT',
    status: 'UPCOMING',
    minPrice: 674,
    maxPrice: 708,
    lotSize: 21,
    issueSizeCr: 8750,
    subscriptionX: 0,
    openDate: '16 Dec 2026',
    closeDate: '19 Dec 2026',
    gmpEstimate: '+₹65 (+9.2%)',
  },
];

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateCandleSeries(stock: Stock, timeframe: Timeframe): CandlePoint[] {
  const counts: Record<Timeframe, number> = {
    '1D': 44,
    '1W': 35,
    '1M': 30,
    '6M': 40,
    '1Y': 48,
    '5Y': 52,
  };

  const volatilityMap: Record<Timeframe, number> = {
    '1D': 0.0028,
    '1W': 0.0065,
    '1M': 0.012,
    '6M': 0.021,
    '1Y': 0.028,
    '5Y': 0.045,
  };

  const count = counts[timeframe];
  const vol = volatilityMap[timeframe];
  const seedBase =
    stock.symbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 0) +
    timeframe.charCodeAt(0) * 97;
  const rand = seededRand(seedBase);

  const startPriceMap: Record<Timeframe, number> = {
    '1D': stock.open,
    '1W': stock.ltp * (1 - (rand() * 0.04 - 0.015)),
    '1M': stock.ltp * (1 - (rand() * 0.09 - 0.03)),
    '6M': stock.ltp * (1 - (rand() * 0.22 - 0.06)),
    '1Y': stock.ltp * (1 - (rand() * 0.34 - 0.08)),
    '5Y': stock.ltp * 0.44,
  };

  let cursor = startPriceMap[timeframe];
  const targetEnd = stock.ltp;
  const points: CandlePoint[] = [];

  for (let i = 0; i < count; i++) {
    const progress = i / (count - 1);
    const drift = ((targetEnd - cursor) / Math.max(1, count - i)) * 0.65;
    const step = (rand() - 0.48) * cursor * vol + drift;
    const open = cursor;
    const close = i === count - 1 ? targetEnd : Math.max(1, open + step);
    const wickUp = Math.abs(rand()) * cursor * vol * 0.7;
    const wickDown = Math.abs(rand()) * cursor * vol * 0.7;
    const high = Math.max(open, close) + wickUp;
    const low = Math.max(0.5, Math.min(open, close) - wickDown);
    const volume = Math.round((stock.volume / count) * (0.6 + rand() * 0.9));

    let timeLabel = '';
    if (timeframe === '1D') {
      const totalMins = 9 * 60 + 15 + Math.round(progress * 375);
      const hh = Math.floor(totalMins / 60);
      const mm = totalMins % 60;
      timeLabel = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    } else if (timeframe === '1W') {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      const dIdx = Math.min(4, Math.floor(progress * 5));
      timeLabel = `${days[dIdx]} ${9 + (i % 6)}:30`;
    } else if (timeframe === '1M') {
      timeLabel = `Day ${i + 1}`;
    } else if (timeframe === '6M' || timeframe === '1Y') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      timeLabel = `${months[i % 12]} '${25 + Math.floor(i / 12)}`;
    } else {
      timeLabel = `${2022 + Math.floor(i / 12)} Q${1 + (Math.floor(i / 3) % 4)}`;
    }

    points.push({
      timeLabel,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });
    cursor = close;
  }

  return points;
}

export function generateMarketDepth(ltp: number): { bids: DepthLevel[]; asks: DepthLevel[] } {
  const tick = ltp >= 1000 ? 0.5 : 0.05;
  const bids: DepthLevel[] = [];
  const asks: DepthLevel[] = [];

  for (let i = 1; i <= 5; i++) {
    bids.push({
      price: Number((ltp - i * tick).toFixed(2)),
      orders: 4 + ((i * 7) % 19),
      qty: 120 * i + ((i * 85) % 410),
    });
    asks.push({
      price: Number((ltp + i * tick).toFixed(2)),
      orders: 3 + ((i * 11) % 17),
      qty: 110 * i + ((i * 95) % 380),
    });
  }
  return { bids, asks };
}
