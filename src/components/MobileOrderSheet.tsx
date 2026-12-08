import { X } from 'lucide-react';
import { Exchange, OrderSide, OrderType, ProductType, Stock } from '../types/market';
import { OrderPanel } from './OrderPanel';

interface MobileOrderSheetProps {
  open: boolean;
  onClose: () => void;
  stock: Stock;
  initialSide: OrderSide;
  availableFunds: number;
  ownedQtyForSymbol: number;
  onPlaceOrder: (payload: {
    symbol: string;
    companyName: string;
    exchange: Exchange;
    side: OrderSide;
    orderType: OrderType;
    product: ProductType;
    quantity: number;
    price: number;
  }) => Promise<{ ok: boolean; message: string }>;
  onOpenFunds: () => void;
}

export function MobileOrderSheet({
  open,
  onClose,
  stock,
  initialSide,
  availableFunds,
  ownedQtyForSymbol,
  onPlaceOrder,
  onOpenFunds,
}: MobileOrderSheetProps) {
  if (!open) return null;

  return (
    <div className="lg:hidden fixed inset-0 z-50 flex items-end bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-800 pb-safe">
        <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 pt-3 pb-2 px-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <div className="w-10" />
          <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order sheet"
            className="w-10 h-10 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          <OrderPanel
            stock={stock}
            initialSide={initialSide}
            availableFunds={availableFunds}
            ownedQtyForSymbol={ownedQtyForSymbol}
            onPlaceOrder={onPlaceOrder}
            onOpenFunds={() => {
              onClose();
              onOpenFunds();
            }}
          />
        </div>
      </div>
    </div>
  );
}
