export type Exchange = 'NSE' | 'BSE';
export type ProductType = 'CNC' | 'MIS' | 'MTF';
export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT' | 'SL';
export type OrderStatus = 'OPEN' | 'EXECUTED' | 'CANCELLED';
export type Timeframe = '1D' | '1W' | '1M' | '6M' | '1Y' | '5Y';
export type AppTab = 'markets' | 'portfolio' | 'orders' | 'mutual-funds' | 'ipos';
export type MobileTab = 'home' | 'watchlist' | 'stock-detail' | 'portfolio' | 'orders' | 'invest';

export interface Stock {
  symbol: string;
  name: string;
  exchange: Exchange;
  sector: string;
  ltp: number;
  prevClose: number;
  open: number;
  high: number;
  low: number;
  week52High: number;
  week52Low: number;
  volume: number;
  marketCapCr: number;
  pe: number;
  pb: number;
  roe: number;
  divYield: number;
  lotSize: number;
}

export interface MarketIndex {
  id: string;
  name: string;
  value: number;
  prevClose: number;
  high: number;
  low: number;
}

export interface CandlePoint {
  timeLabel: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface DepthLevel {
  price: number;
  orders: number;
  qty: number;
}

export interface HoldingRecord {
  id: string;
  ownerId: string;
  symbol: string;
  companyName: string;
  exchange: Exchange;
  product: ProductType;
  quantity: number;
  avgPrice: number;
  updatedAt?: unknown;
}

export interface OrderRecord {
  orderId: string;
  ownerId: string;
  symbol: string;
  companyName: string;
  exchange: Exchange;
  side: OrderSide;
  orderType: OrderType;
  product: ProductType;
  quantity: number;
  price: number;
  status: OrderStatus;
  createdAtMs: number;
}

export interface MutualFund {
  id: string;
  name: string;
  amc: string;
  category: 'Small Cap' | 'Flexi Cap' | 'Mid Cap' | 'Index' | 'ELSS Tax Saver' | 'Large Cap';
  nav: number;
  cagr1Y: number;
  cagr3Y: number;
  cagr5Y: number;
  minSip: number;
  expenseRatio: number;
  risk: 'High' | 'Very High' | 'Moderate';
  aumCr: number;
}

export interface SipRecord {
  id: string;
  ownerId: string;
  fundId: string;
  fundName: string;
  category: string;
  mode: 'SIP' | 'LUMPSUM';
  amount: number;
  sipDay: number;
  status: 'ACTIVE' | 'PAUSED' | 'CANCELLED';
  createdAtMs: number;
}

export interface IpoListing {
  id: string;
  companyName: string;
  sector: string;
  status: 'OPEN' | 'UPCOMING';
  minPrice: number;
  maxPrice: number;
  lotSize: number;
  issueSizeCr: number;
  subscriptionX: number;
  openDate: string;
  closeDate: string;
  gmpEstimate: string;
}

export interface IpoApplicationRecord {
  id: string;
  ownerId: string;
  ipoId: string;
  companyName: string;
  lots: number;
  bidPrice: number;
  totalAmount: number;
  upiId: string;
  status: 'SUBMITTED' | 'ALLOTTED' | 'CANCELLED';
  createdAtMs: number;
}

export interface FundTransactionRecord {
  id: string;
  ownerId: string;
  type: 'DEPOSIT' | 'WITHDRAW' | 'TRADE_DEBIT' | 'TRADE_CREDIT';
  amount: number;
  note: string;
  createdAtMs: number;
}

export interface UserAccountState {
  uid: string;
  displayName: string;
  availableFunds: number;
  usedMargin: number;
  watchlist1: string[];
  watchlist2: string[];
}
