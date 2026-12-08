import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_WATCHLIST_1,
  DEFAULT_WATCHLIST_2,
  INITIAL_INDICES,
  INITIAL_STOCKS,
} from './data/indianMarketData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import { formatINR } from './lib/formatters';
import {
  AppTab,
  Exchange,
  FundTransactionRecord,
  HoldingRecord,
  IpoApplicationRecord,
  IpoListing,
  MarketIndex,
  MobileTab,
  MutualFund,
  OrderRecord,
  OrderSide,
  OrderType,
  ProductType,
  SipRecord,
  Stock,
} from './types/market';
import { Header } from './components/Header';
import { OfflineBanner } from './components/OfflineBanner';
import { WatchlistSidebar } from './components/WatchlistSidebar';
import { MarketsView } from './components/MarketsView';
import { PortfolioView } from './components/PortfolioView';
import { OrdersView } from './components/OrdersView';
import { MutualFundsView } from './components/MutualFundsView';
import { IposView } from './components/IposView';
import { FundsDrawer } from './components/FundsDrawer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileHomeView } from './components/MobileHomeView';
import { MobileOrderSheet } from './components/MobileOrderSheet';

const GUEST_HOLDINGS: HoldingRecord[] = [
  {
    id: 'RELIANCE_CNC',
    ownerId: 'guest',
    symbol: 'RELIANCE',
    companyName: 'Reliance Industries Ltd',
    exchange: 'NSE',
    product: 'CNC',
    quantity: 40,
    avgPrice: 1265.5,
  },
  {
    id: 'TCS_CNC',
    ownerId: 'guest',
    symbol: 'TCS',
    companyName: 'Tata Consultancy Services',
    exchange: 'NSE',
    product: 'CNC',
    quantity: 12,
    avgPrice: 4180.0,
  },
  {
    id: 'HDFCBANK_CNC',
    ownerId: 'guest',
    symbol: 'HDFCBANK',
    companyName: 'HDFC Bank Ltd',
    exchange: 'NSE',
    product: 'CNC',
    quantity: 35,
    avgPrice: 1740.25,
  },
];

const GUEST_ORDERS: OrderRecord[] = [
  {
    orderId: 'ORD_DEMO_1',
    ownerId: 'guest',
    symbol: 'RELIANCE',
    companyName: 'Reliance Industries Ltd',
    exchange: 'NSE',
    side: 'BUY',
    orderType: 'MARKET',
    product: 'CNC',
    quantity: 40,
    price: 1265.5,
    status: 'EXECUTED',
    createdAtMs: Date.now() - 86400000,
  },
  {
    orderId: 'ORD_DEMO_2',
    ownerId: 'guest',
    symbol: 'TCS',
    companyName: 'Tata Consultancy Services',
    exchange: 'NSE',
    side: 'BUY',
    orderType: 'LIMIT',
    product: 'CNC',
    quantity: 12,
    price: 4180.0,
    status: 'EXECUTED',
    createdAtMs: Date.now() - 43200000,
  },
];

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('markets');
  const [mobileTab, setMobileTab] = useState<MobileTab>('home');
  const [mobileReturnTab, setMobileReturnTab] = useState<MobileTab>('home');
  const [investSubTab, setInvestSubTab] = useState<'mf' | 'ipo'>('mf');
  const [mobileOrderSheetOpen, setMobileOrderSheetOpen] = useState<boolean>(false);

  const [stocks, setStocks] = useState<Stock[]>(INITIAL_STOCKS);
  const [indices, setIndices] = useState<MarketIndex[]>(INITIAL_INDICES);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('RELIANCE');
  const [orderSide, setOrderSide] = useState<OrderSide>('BUY');
  const [liveFeedRunning, setLiveFeedRunning] = useState<boolean>(true);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('angeledge-theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Auth & User State
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Account & Portfolio State
  const [availableFunds, setAvailableFunds] = useState<number>(500000);
  const [usedMargin, setUsedMargin] = useState<number>(0);
  const [watchlist1, setWatchlist1] = useState<string[]>(DEFAULT_WATCHLIST_1);
  const [watchlist2, setWatchlist2] = useState<string[]>(DEFAULT_WATCHLIST_2);
  const [holdings, setHoldings] = useState<HoldingRecord[]>(GUEST_HOLDINGS);
  const [orders, setOrders] = useState<OrderRecord[]>(GUEST_ORDERS);
  const [sips, setSips] = useState<SipRecord[]>([]);
  const [ipoApplications, setIpoApplications] = useState<IpoApplicationRecord[]>([]);
  const [transactions, setTransactions] = useState<FundTransactionRecord[]>([
    {
      id: 'TX_INIT',
      ownerId: 'guest',
      type: 'DEPOSIT',
      amount: 500000,
      note: 'Opening Virtual Demat Balance',
      createdAtMs: Date.now() - 86400000,
    },
  ]);
  const [hasLoadedStarter, setHasLoadedStarter] = useState<boolean>(false);
  const [fundsDrawerOpen, setFundsDrawerOpen] = useState<boolean>(false);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('angeledge-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  // Simulated realistic NSE/BSE micro-ticks
  useEffect(() => {
    if (!liveFeedRunning) return;
    const timer = window.setInterval(() => {
      setStocks((prev) =>
        prev.map((s) => {
          if (Math.random() > 0.55) return s;
          const delta = s.ltp * (Math.random() - 0.495) * 0.0022;
          const nextLtp = Number(Math.max(1, s.ltp + delta).toFixed(2));
          return {
            ...s,
            ltp: nextLtp,
            high: Math.max(s.high, nextLtp),
            low: Math.min(s.low, nextLtp),
          };
        })
      );
      setIndices((prev) =>
        prev.map((idx) => {
          if (Math.random() > 0.5) return idx;
          const delta = idx.value * (Math.random() - 0.495) * 0.0008;
          return {
            ...idx,
            value: Number(Math.max(1, idx.value + delta).toFixed(2)),
          };
        })
      );
    }, 2600);
    return () => window.clearInterval(timer);
  }, [liveFeedRunning]);

  // Hydrate authenticated user's Firestore workspace
  const hydrateUserData = useCallback(async (currentUser: User) => {
    const uid = currentUser.uid;
    const userRef = doc(db, 'users', uid);

    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const displayName = (currentUser.displayName || 'Trader').slice(0, 100);
        await setDoc(userRef, {
          uid,
          displayName,
          availableFunds: 500000,
          usedMargin: 0,
          watchlist1: DEFAULT_WATCHLIST_1,
          watchlist2: DEFAULT_WATCHLIST_2,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setAvailableFunds(500000);
        setUsedMargin(0);
        setWatchlist1(DEFAULT_WATCHLIST_1);
        setWatchlist2(DEFAULT_WATCHLIST_2);
        setHoldings([]);
        setOrders([]);
        setSips([]);
        setIpoApplications([]);
        setTransactions([]);
        setHasLoadedStarter(false);
        return;
      }

      const data = snap.data();
      setAvailableFunds(Number(data.availableFunds ?? 500000));
      setUsedMargin(Number(data.usedMargin ?? 0));
      setWatchlist1(Array.isArray(data.watchlist1) ? data.watchlist1 : DEFAULT_WATCHLIST_1);
      setWatchlist2(Array.isArray(data.watchlist2) ? data.watchlist2 : DEFAULT_WATCHLIST_2);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    }

    try {
      const [hSnap, oSnap, sSnap, iSnap, tSnap] = await Promise.all([
        getDocs(query(collection(db, `users/${uid}/holdings`), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, `users/${uid}/orders`), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, `users/${uid}/sips`), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, `users/${uid}/ipoApplications`), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, `users/${uid}/transactions`), where('ownerId', '==', uid), limit(50))),
      ]);

      const loadedHoldings: HoldingRecord[] = hSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: d.id,
          ownerId: x.ownerId,
          symbol: x.symbol,
          companyName: x.companyName,
          exchange: x.exchange,
          product: x.product,
          quantity: Number(x.quantity),
          avgPrice: Number(x.avgPrice),
        };
      });
      setHoldings(loadedHoldings);
      setHasLoadedStarter(loadedHoldings.length > 0);

      setOrders(
        oSnap.docs.map((d) => {
          const x = d.data();
          return {
            orderId: x.orderId,
            ownerId: x.ownerId,
            symbol: x.symbol,
            companyName: x.companyName,
            exchange: x.exchange,
            side: x.side,
            orderType: x.orderType,
            product: x.product,
            quantity: Number(x.quantity),
            price: Number(x.price),
            status: x.status,
            createdAtMs: toMillis(x.createdAt),
          };
        })
      );

      setSips(
        sSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            ownerId: x.ownerId,
            fundId: x.fundId,
            fundName: x.fundName,
            category: x.category,
            mode: x.mode,
            amount: Number(x.amount),
            sipDay: Number(x.sipDay),
            status: x.status,
            createdAtMs: toMillis(x.createdAt),
          };
        })
      );

      setIpoApplications(
        iSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            ownerId: x.ownerId,
            ipoId: x.ipoId,
            companyName: x.companyName,
            lots: Number(x.lots),
            bidPrice: Number(x.bidPrice),
            totalAmount: Number(x.totalAmount),
            upiId: x.upiId,
            status: x.status,
            createdAtMs: toMillis(x.createdAt),
          };
        })
      );

      setTransactions(
        tSnap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              ownerId: x.ownerId,
              type: x.type,
              amount: Number(x.amount),
              note: x.note,
              createdAtMs: toMillis(x.createdAt),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs)
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}`);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        void hydrateUserData(currentUser);
      } else {
        setAvailableFunds(500000);
        setUsedMargin(0);
        setWatchlist1(DEFAULT_WATCHLIST_1);
        setWatchlist2(DEFAULT_WATCHLIST_2);
        setHoldings(GUEST_HOLDINGS);
        setOrders(GUEST_ORDERS);
        setSips([]);
        setIpoApplications([]);
        setTransactions([
          {
            id: 'TX_INIT',
            ownerId: 'guest',
            type: 'DEPOSIT',
            amount: 500000,
            note: 'Opening Virtual Demat Balance',
            createdAtMs: Date.now() - 86400000,
          },
        ]);
        setHasLoadedStarter(false);
      }
    });
    return unsub;
  }, [hydrateUserData]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign-in could not be completed.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setFundsDrawerOpen(false);
  };

  const stocksMap = useMemo(() => {
    const map = new Map<string, Stock>();
    for (const s of stocks) map.set(s.symbol, s);
    return map;
  }, [stocks]);

  const selectedStock = stocksMap.get(selectedSymbol) ?? stocks[0];

  const ownedQtyForSymbol = useMemo(() => {
    const h = holdings.find((item) => item.symbol === selectedSymbol && item.product === 'CNC');
    return h?.quantity ?? 0;
  }, [holdings, selectedSymbol]);

  const handleToggleWatchlist = async (listKey: 'watchlist1' | 'watchlist2', symbol: string) => {
    const current = listKey === 'watchlist1' ? watchlist1 : watchlist2;
    const exists = current.includes(symbol);
    if (!exists && current.length >= 30) return;

    const updated = exists ? current.filter((s) => s !== symbol) : [...current, symbol];
    const nextW1 = listKey === 'watchlist1' ? updated : watchlist1;
    const nextW2 = listKey === 'watchlist2' ? updated : watchlist2;

    setWatchlist1(nextW1);
    setWatchlist2(nextW2);

    if (user) {
      const userPath = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          watchlist1: nextW1,
          watchlist2: nextW2,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    }
  };

  const applyExecutedTradeToHoldings = async (params: {
    uid: string | null;
    symbol: string;
    companyName: string;
    exchange: Exchange;
    side: OrderSide;
    product: ProductType;
    quantity: number;
    price: number;
  }) => {
    const holdingId = `${params.symbol}_${params.product}`;
    const existing = holdings.find((h) => h.id === holdingId);

    if (params.side === 'BUY') {
      if (existing) {
        const newQty = existing.quantity + params.quantity;
        const newAvg = Number(
          ((existing.quantity * existing.avgPrice + params.quantity * params.price) / newQty).toFixed(2)
        );
        const updated: HoldingRecord = { ...existing, quantity: newQty, avgPrice: newAvg };
        setHoldings((prev) => prev.map((h) => (h.id === holdingId ? updated : h)));
        if (params.uid) {
          const path = `users/${params.uid}/holdings/${holdingId}`;
          try {
            await updateDoc(doc(db, 'users', params.uid, 'holdings', holdingId), {
              quantity: newQty,
              avgPrice: newAvg,
              updatedAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.UPDATE, path);
          }
        }
      } else {
        const created: HoldingRecord = {
          id: holdingId,
          ownerId: params.uid ?? 'guest',
          symbol: params.symbol,
          companyName: params.companyName,
          exchange: params.exchange,
          product: params.product,
          quantity: params.quantity,
          avgPrice: params.price,
        };
        setHoldings((prev) => [created, ...prev]);
        if (params.uid) {
          const path = `users/${params.uid}/holdings/${holdingId}`;
          try {
            await setDoc(doc(db, 'users', params.uid, 'holdings', holdingId), {
              ownerId: params.uid,
              symbol: params.symbol,
              companyName: params.companyName,
              exchange: params.exchange,
              product: params.product,
              quantity: params.quantity,
              avgPrice: params.price,
              updatedAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, path);
          }
        }
      }
    } else if (existing) {
      const remaining = existing.quantity - params.quantity;
      if (remaining <= 0) {
        setHoldings((prev) => prev.filter((h) => h.id !== holdingId));
        if (params.uid) {
          const path = `users/${params.uid}/holdings/${holdingId}`;
          try {
            await deleteDoc(doc(db, 'users', params.uid, 'holdings', holdingId));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, path);
          }
        }
      } else {
        const updated: HoldingRecord = { ...existing, quantity: remaining };
        setHoldings((prev) => prev.map((h) => (h.id === holdingId ? updated : h)));
        if (params.uid) {
          const path = `users/${params.uid}/holdings/${holdingId}`;
          try {
            await updateDoc(doc(db, 'users', params.uid, 'holdings', holdingId), {
              quantity: remaining,
              avgPrice: existing.avgPrice,
              updatedAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.UPDATE, path);
          }
        }
      }
    }
  };

  const recordTransaction = async (
    uid: string | null,
    type: FundTransactionRecord['type'],
    amount: number,
    note: string
  ) => {
    const txId = makeId('tx');
    const rec: FundTransactionRecord = {
      id: txId,
      ownerId: uid ?? 'guest',
      type,
      amount: Number(amount.toFixed(2)),
      note: note.slice(0, 160),
      createdAtMs: Date.now(),
    };
    setTransactions((prev) => [rec, ...prev]);

    if (uid) {
      const path = `users/${uid}/transactions/${txId}`;
      try {
        await setDoc(doc(db, 'users', uid, 'transactions', txId), {
          ownerId: uid,
          type,
          amount: Number(amount.toFixed(2)),
          note: note.slice(0, 160),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }
  };

  const handlePlaceOrder = async (payload: {
    symbol: string;
    companyName: string;
    exchange: Exchange;
    side: OrderSide;
    orderType: OrderType;
    product: ProductType;
    quantity: number;
    price: number;
  }): Promise<{ ok: boolean; message: string }> => {
    const marginMultiplier = payload.product === 'MIS' ? 0.2 : payload.product === 'MTF' ? 0.25 : 1;
    const requiredMargin = Number((payload.quantity * payload.price * marginMultiplier).toFixed(2));

    if (payload.side === 'BUY' && requiredMargin > availableFunds) {
      return { ok: false, message: 'Insufficient available funds for this order.' };
    }

    const orderId = makeId('ord');
    const isMarket = payload.orderType === 'MARKET';
    const status = isMarket ? 'EXECUTED' : 'OPEN';
    const uid = user?.uid ?? null;

    const newOrder: OrderRecord = {
      orderId,
      ownerId: uid ?? 'guest',
      symbol: payload.symbol,
      companyName: payload.companyName,
      exchange: payload.exchange,
      side: payload.side,
      orderType: payload.orderType,
      product: payload.product,
      quantity: payload.quantity,
      price: payload.price,
      status,
      createdAtMs: Date.now(),
    };

    setOrders((prev) => [newOrder, ...prev]);

    if (uid) {
      const orderPath = `users/${uid}/orders/${orderId}`;
      try {
        await setDoc(doc(db, 'users', uid, 'orders', orderId), {
          ownerId: uid,
          orderId,
          symbol: payload.symbol,
          companyName: payload.companyName,
          exchange: payload.exchange,
          side: payload.side,
          orderType: payload.orderType,
          product: payload.product,
          quantity: payload.quantity,
          price: payload.price,
          status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, orderPath);
      }
    }

    let nextFunds = availableFunds;
    let nextMargin = usedMargin;

    if (isMarket) {
      if (payload.side === 'BUY') {
        nextFunds = Number(Math.max(0, availableFunds - requiredMargin).toFixed(2));
        await recordTransaction(
          uid,
          'TRADE_DEBIT',
          requiredMargin,
          `Bought ${payload.quantity} ${payload.symbol} (${payload.product})`
        );
      } else {
        const credit = Number((payload.quantity * payload.price).toFixed(2));
        nextFunds = Number((availableFunds + credit).toFixed(2));
        await recordTransaction(
          uid,
          'TRADE_CREDIT',
          credit,
          `Sold ${payload.quantity} ${payload.symbol} (${payload.product})`
        );
      }
      await applyExecutedTradeToHoldings({
        uid,
        symbol: payload.symbol,
        companyName: payload.companyName,
        exchange: payload.exchange,
        side: payload.side,
        product: payload.product,
        quantity: payload.quantity,
        price: payload.price,
      });
    } else if (payload.side === 'BUY') {
      nextFunds = Number(Math.max(0, availableFunds - requiredMargin).toFixed(2));
      nextMargin = Number((usedMargin + requiredMargin).toFixed(2));
    }

    setAvailableFunds(nextFunds);
    setUsedMargin(nextMargin);

    if (uid) {
      const userPath = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          availableFunds: nextFunds,
          usedMargin: nextMargin,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    }

    return {
      ok: true,
      message: isMarket
        ? `${payload.side} ${payload.quantity} ${payload.symbol} executed at ${formatINR(payload.price)}.`
        : `${payload.orderType} ${payload.side} order placed for ${payload.quantity} ${payload.symbol} at ${formatINR(payload.price)}.`,
    };
  };

  const handleExecuteOpenOrder = async (orderId: string) => {
    const target = orders.find((o) => o.orderId === orderId && o.status === 'OPEN');
    if (!target) return;

    const livePrice = stocksMap.get(target.symbol)?.ltp ?? target.price;
    const uid = user?.uid ?? null;

    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId ? { ...o, status: 'EXECUTED', price: livePrice } : o
      )
    );

    if (uid) {
      const path = `users/${uid}/orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'orders', orderId), {
          status: 'EXECUTED',
          price: livePrice,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }

    const marginMultiplier = target.product === 'MIS' ? 0.2 : target.product === 'MTF' ? 0.25 : 1;
    const blockedMargin = Number((target.quantity * target.price * marginMultiplier).toFixed(2));
    let nextFunds = availableFunds;
    let nextMargin = usedMargin;

    if (target.side === 'BUY') {
      nextMargin = Number(Math.max(0, usedMargin - blockedMargin).toFixed(2));
      await recordTransaction(
        uid,
        'TRADE_DEBIT',
        blockedMargin,
        `Executed ${target.quantity} ${target.symbol} (${target.product})`
      );
    } else {
      const credit = Number((target.quantity * livePrice).toFixed(2));
      nextFunds = Number((availableFunds + credit).toFixed(2));
      await recordTransaction(
        uid,
        'TRADE_CREDIT',
        credit,
        `Sold ${target.quantity} ${target.symbol} (${target.product})`
      );
    }

    setAvailableFunds(nextFunds);
    setUsedMargin(nextMargin);
    if (uid) {
      try {
        await updateDoc(doc(db, 'users', uid), {
          availableFunds: nextFunds,
          usedMargin: nextMargin,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    }

    await applyExecutedTradeToHoldings({
      uid,
      symbol: target.symbol,
      companyName: target.companyName,
      exchange: target.exchange,
      side: target.side,
      product: target.product,
      quantity: target.quantity,
      price: livePrice,
    });
  };

  const handleCancelOpenOrder = async (orderId: string) => {
    const target = orders.find((o) => o.orderId === orderId && o.status === 'OPEN');
    if (!target) return;
    const uid = user?.uid ?? null;

    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status: 'CANCELLED' } : o))
    );

    if (uid) {
      const path = `users/${uid}/orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'orders', orderId), {
          status: 'CANCELLED',
          price: target.price,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }

    if (target.side === 'BUY') {
      const marginMultiplier = target.product === 'MIS' ? 0.2 : target.product === 'MTF' ? 0.25 : 1;
      const refund = Number((target.quantity * target.price * marginMultiplier).toFixed(2));
      const nextFunds = Number((availableFunds + refund).toFixed(2));
      const nextMargin = Number(Math.max(0, usedMargin - refund).toFixed(2));
      setAvailableFunds(nextFunds);
      setUsedMargin(nextMargin);
      if (uid) {
        try {
          await updateDoc(doc(db, 'users', uid), {
            availableFunds: nextFunds,
            usedMargin: nextMargin,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
        }
      }
    }
  };

  const handleLoadStarterPortfolio = async () => {
    if (hasLoadedStarter) return;
    const uid = user?.uid ?? null;
    setHasLoadedStarter(true);

    const starter = GUEST_HOLDINGS.map((h) => ({
      ...h,
      ownerId: uid ?? 'guest',
    }));
    setHoldings(starter);

    if (uid) {
      for (const h of starter) {
        const path = `users/${uid}/holdings/${h.id}`;
        try {
          await setDoc(doc(db, 'users', uid, 'holdings', h.id), {
            ownerId: uid,
            symbol: h.symbol,
            companyName: h.companyName,
            exchange: h.exchange,
            product: h.product,
            quantity: h.quantity,
            avgPrice: h.avgPrice,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
    }
  };

  const handleCreateSip = async (payload: {
    fund: MutualFund;
    mode: 'SIP' | 'LUMPSUM';
    amount: number;
    sipDay: number;
  }): Promise<{ ok: boolean; message: string }> => {
    if (payload.amount > availableFunds) {
      return { ok: false, message: 'Insufficient Demat funds.' };
    }
    const uid = user?.uid ?? null;
    const sipId = makeId('sip');
    const newSip: SipRecord = {
      id: sipId,
      ownerId: uid ?? 'guest',
      fundId: payload.fund.id,
      fundName: payload.fund.name,
      category: payload.fund.category,
      mode: payload.mode,
      amount: payload.amount,
      sipDay: payload.sipDay,
      status: 'ACTIVE',
      createdAtMs: Date.now(),
    };
    setSips((prev) => [newSip, ...prev]);

    const nextFunds = Number((availableFunds - payload.amount).toFixed(2));
    setAvailableFunds(nextFunds);

    if (uid) {
      const sipPath = `users/${uid}/sips/${sipId}`;
      try {
        await setDoc(doc(db, 'users', uid, 'sips', sipId), {
          ownerId: uid,
          fundId: payload.fund.id,
          fundName: payload.fund.name,
          category: payload.fund.category,
          mode: payload.mode,
          amount: payload.amount,
          sipDay: payload.sipDay,
          status: 'ACTIVE',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'users', uid), {
          availableFunds: nextFunds,
          usedMargin,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, sipPath);
      }
    }

    await recordTransaction(
      uid,
      'TRADE_DEBIT',
      payload.amount,
      `${payload.mode} in ${payload.fund.name.slice(0, 48)}`
    );

    return { ok: true, message: `${payload.mode} order confirmed for ${formatINR(payload.amount, 0)}.` };
  };

  const handleUpdateSipStatus = async (
    sipId: string,
    status: 'ACTIVE' | 'PAUSED' | 'CANCELLED'
  ) => {
    const target = sips.find((s) => s.id === sipId);
    if (!target || target.status === 'CANCELLED') return;
    setSips((prev) => prev.map((s) => (s.id === sipId ? { ...s, status } : s)));
    if (user) {
      const path = `users/${user.uid}/sips/${sipId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'sips', sipId), {
          status,
          amount: target.amount,
          sipDay: target.sipDay,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  };

  const handleApplyIpo = async (payload: {
    ipo: IpoListing;
    lots: number;
    bidPrice: number;
    upiId: string;
  }): Promise<{ ok: boolean; message: string }> => {
    const totalAmount = payload.lots * payload.ipo.lotSize * payload.bidPrice;
    const uid = user?.uid ?? null;
    const appId = makeId('ipo');
    const newApp: IpoApplicationRecord = {
      id: appId,
      ownerId: uid ?? 'guest',
      ipoId: payload.ipo.id,
      companyName: payload.ipo.companyName,
      lots: payload.lots,
      bidPrice: payload.bidPrice,
      totalAmount,
      upiId: payload.upiId,
      status: 'SUBMITTED',
      createdAtMs: Date.now(),
    };
    setIpoApplications((prev) => [newApp, ...prev]);

    if (uid) {
      const path = `users/${uid}/ipoApplications/${appId}`;
      try {
        await setDoc(doc(db, 'users', uid, 'ipoApplications', appId), {
          ownerId: uid,
          ipoId: payload.ipo.id,
          companyName: payload.ipo.companyName,
          lots: payload.lots,
          bidPrice: payload.bidPrice,
          totalAmount,
          upiId: payload.upiId,
          status: 'SUBMITTED',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    return {
      ok: true,
      message: `IPO mandate sent to ${payload.upiId} for ${formatINR(totalAmount, 0)}.`,
    };
  };

  const handleCancelIpo = async (appId: string) => {
    const target = ipoApplications.find((a) => a.id === appId && a.status === 'SUBMITTED');
    if (!target) return;
    setIpoApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'CANCELLED' } : a))
    );
    if (user) {
      const path = `users/${user.uid}/ipoApplications/${appId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'ipoApplications', appId), {
          status: 'CANCELLED',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  };

  const handleAddFunds = async (amount: number): Promise<{ ok: boolean; message: string }> => {
    const uid = user?.uid ?? null;
    const nextFunds = Number((availableFunds + amount).toFixed(2));
    setAvailableFunds(nextFunds);
    if (uid) {
      try {
        await updateDoc(doc(db, 'users', uid), {
          availableFunds: nextFunds,
          usedMargin,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    }
    await recordTransaction(uid, 'DEPOSIT', amount, 'Instant UPI Deposit to Demat');
    return { ok: true, message: `${formatINR(amount)} added to your Demat wallet.` };
  };

  const handleWithdrawFunds = async (amount: number): Promise<{ ok: boolean; message: string }> => {
    if (amount > availableFunds) {
      return { ok: false, message: 'Withdrawal exceeds available Demat balance.' };
    }
    const uid = user?.uid ?? null;
    const nextFunds = Number((availableFunds - amount).toFixed(2));
    setAvailableFunds(nextFunds);
    if (uid) {
      try {
        await updateDoc(doc(db, 'users', uid), {
          availableFunds: nextFunds,
          usedMargin,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    }
    await recordTransaction(uid, 'WITHDRAW', amount, 'Bank Payout Withdrawal');
    return { ok: true, message: `${formatINR(amount)} withdrawal initiated.` };
  };

  const openMobileStockDetail = (symbol: string, side: OrderSide = 'BUY', openSheet = false) => {
    setSelectedSymbol(symbol);
    setOrderSide(side);
    if (mobileTab !== 'stock-detail') {
      setMobileReturnTab(mobileTab);
    }
    setMobileTab('stock-detail');
    if (openSheet) {
      setMobileOrderSheetOpen(true);
    }
  };

  const mobileHeaderTitle =
    mobileTab === 'stock-detail'
      ? `${selectedStock.symbol} · ${selectedStock.exchange}`
      : mobileTab === 'watchlist'
      ? 'Watchlist'
      : mobileTab === 'portfolio'
      ? 'Portfolio'
      : mobileTab === 'orders'
      ? 'Orders'
      : mobileTab === 'invest'
      ? 'Mutual Funds & IPOs'
      : 'AngelEdge';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <OfflineBanner />

      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'markets') setMobileTab('home');
          if (tab === 'portfolio') setMobileTab('portfolio');
          if (tab === 'orders') setMobileTab('orders');
          if (tab === 'mutual-funds') {
            setInvestSubTab('mf');
            setMobileTab('invest');
          }
          if (tab === 'ipos') {
            setInvestSubTab('ipo');
            setMobileTab('invest');
          }
        }}
        user={user}
        authLoading={authLoading}
        availableFunds={availableFunds}
        onSignIn={handleSignIn}
        onOpenFunds={() => setFundsDrawerOpen(true)}
        mobileTitle={mobileHeaderTitle}
        showMobileBack={mobileTab === 'stock-detail'}
        onMobileBack={() => setMobileTab(mobileReturnTab)}
      />

      {authError && (
        <div className="bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-900 px-4 py-2 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
          <span>{authError}</span>
          <button type="button" onClick={() => setAuthError(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {!authLoading && !user && (
        <div className="bg-indigo-50/80 dark:bg-indigo-950/30 border-b border-indigo-100 dark:border-indigo-900/60 px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-700 dark:text-slate-300">
            Paper-trading mode · ₹5,00,000 virtual margin. Sign in to sync trades.
          </span>
          <button
            type="button"
            onClick={handleSignIn}
            className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
          >
            Sign in &amp; Sync
          </button>
        </div>
      )}

      {/* DESKTOP MULTI-COLUMN TERMINAL (lg and above) */}
      <div className="hidden lg:flex flex-1 flex-row">
        <WatchlistSidebar
          stocks={stocks}
          selectedSymbol={selectedSymbol}
          watchlist1={watchlist1}
          watchlist2={watchlist2}
          onSelectStock={(sym) => {
            setSelectedSymbol(sym);
            setActiveTab('markets');
          }}
          onQuickTrade={(sym, side) => {
            setSelectedSymbol(sym);
            setOrderSide(side);
            setActiveTab('markets');
          }}
          onToggleWatchlist={handleToggleWatchlist}
        />

        <main className="flex-1 min-w-0">
          {activeTab === 'markets' && (
            <MarketsView
              indices={indices}
              stock={selectedStock}
              orderSide={orderSide}
              availableFunds={availableFunds}
              ownedQtyForSymbol={ownedQtyForSymbol}
              liveFeedRunning={liveFeedRunning}
              isDark={isDark}
              onToggleLiveFeed={() => setLiveFeedRunning((v) => !v)}
              onToggleTheme={() => setIsDark((d) => !d)}
              onPlaceOrder={handlePlaceOrder}
              onOpenFunds={() => setFundsDrawerOpen(true)}
            />
          )}

          {activeTab === 'portfolio' && (
            <PortfolioView
              holdings={holdings}
              stocksMap={stocksMap}
              onTradeStock={(sym, side) => {
                setSelectedSymbol(sym);
                setOrderSide(side);
                setActiveTab('markets');
              }}
              onBrowseMarkets={() => setActiveTab('markets')}
              onLoadStarterPortfolio={handleLoadStarterPortfolio}
              hasLoadedStarter={hasLoadedStarter}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              onExecuteOpenOrder={handleExecuteOpenOrder}
              onCancelOpenOrder={handleCancelOpenOrder}
              onBrowseMarkets={() => setActiveTab('markets')}
            />
          )}

          {activeTab === 'mutual-funds' && (
            <MutualFundsView
              sips={sips}
              availableFunds={availableFunds}
              onCreateSip={handleCreateSip}
              onUpdateSipStatus={handleUpdateSipStatus}
            />
          )}

          {activeTab === 'ipos' && (
            <IposView
              applications={ipoApplications}
              onApplyIpo={handleApplyIpo}
              onCancelIpo={handleCancelIpo}
            />
          )}
        </main>
      </div>

      {/* MOBILE THUMB-FIRST APP EXPERIENCE (below lg) */}
      <div className="lg:hidden flex-1 flex flex-col">
        {mobileTab === 'home' && (
          <MobileHomeView
            indices={indices}
            stocks={stocks}
            holdings={holdings}
            availableFunds={availableFunds}
            onSelectStock={(sym) => openMobileStockDetail(sym, 'BUY', false)}
            onNavigateMobile={(tab, sub) => {
              if (sub) setInvestSubTab(sub);
              setMobileTab(tab);
            }}
            onOpenFunds={() => setFundsDrawerOpen(true)}
          />
        )}

        {mobileTab === 'watchlist' && (
          <WatchlistSidebar
            mobileFullScreen
            stocks={stocks}
            selectedSymbol={selectedSymbol}
            watchlist1={watchlist1}
            watchlist2={watchlist2}
            onSelectStock={(sym) => openMobileStockDetail(sym, 'BUY', false)}
            onQuickTrade={(sym, side) => openMobileStockDetail(sym, side, true)}
            onToggleWatchlist={handleToggleWatchlist}
          />
        )}

        {mobileTab === 'stock-detail' && (
          <MarketsView
            indices={indices}
            stock={selectedStock}
            orderSide={orderSide}
            availableFunds={availableFunds}
            ownedQtyForSymbol={ownedQtyForSymbol}
            liveFeedRunning={liveFeedRunning}
            isDark={isDark}
            onToggleLiveFeed={() => setLiveFeedRunning((v) => !v)}
            onToggleTheme={() => setIsDark((d) => !d)}
            onPlaceOrder={handlePlaceOrder}
            onOpenFunds={() => setFundsDrawerOpen(true)}
            onOpenMobileOrderSheet={(side) => {
              setOrderSide(side);
              setMobileOrderSheetOpen(true);
            }}
          />
        )}

        {mobileTab === 'portfolio' && (
          <div className="pb-20">
            <PortfolioView
              holdings={holdings}
              stocksMap={stocksMap}
              onTradeStock={(sym, side) => openMobileStockDetail(sym, side, true)}
              onBrowseMarkets={() => setMobileTab('watchlist')}
              onLoadStarterPortfolio={handleLoadStarterPortfolio}
              hasLoadedStarter={hasLoadedStarter}
            />
          </div>
        )}

        {mobileTab === 'orders' && (
          <div className="pb-20">
            <OrdersView
              orders={orders}
              onExecuteOpenOrder={handleExecuteOpenOrder}
              onCancelOpenOrder={handleCancelOpenOrder}
              onBrowseMarkets={() => setMobileTab('watchlist')}
            />
          </div>
        )}

        {mobileTab === 'invest' && (
          <div className="pb-20">
            <div className="px-4 pt-4">
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => setInvestSubTab('mf')}
                  className={`min-h-[44px] text-xs font-semibold rounded-lg transition-colors ${
                    investSubTab === 'mf'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Mutual Funds &amp; SIPs
                </button>
                <button
                  type="button"
                  onClick={() => setInvestSubTab('ipo')}
                  className={`min-h-[44px] text-xs font-semibold rounded-lg transition-colors ${
                    investSubTab === 'ipo'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  IPOs
                </button>
              </div>
            </div>

            {investSubTab === 'mf' ? (
              <MutualFundsView
                sips={sips}
                availableFunds={availableFunds}
                onCreateSip={handleCreateSip}
                onUpdateSipStatus={handleUpdateSipStatus}
              />
            ) : (
              <IposView
                applications={ipoApplications}
                onApplyIpo={handleApplyIpo}
                onCancelIpo={handleCancelIpo}
              />
            )}
          </div>
        )}

        {mobileTab !== 'stock-detail' && (
          <MobileBottomNav
            activeTab={mobileTab}
            onSelectTab={(tab) => setMobileTab(tab)}
          />
        )}

        <MobileOrderSheet
          open={mobileOrderSheetOpen}
          onClose={() => setMobileOrderSheetOpen(false)}
          stock={selectedStock}
          initialSide={orderSide}
          availableFunds={availableFunds}
          ownedQtyForSymbol={ownedQtyForSymbol}
          onPlaceOrder={handlePlaceOrder}
          onOpenFunds={() => setFundsDrawerOpen(true)}
        />
      </div>

      <FundsDrawer
        open={fundsDrawerOpen}
        onClose={() => setFundsDrawerOpen(false)}
        user={user}
        availableFunds={availableFunds}
        usedMargin={usedMargin}
        transactions={transactions}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onAddFunds={handleAddFunds}
        onWithdrawFunds={handleWithdrawFunds}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
