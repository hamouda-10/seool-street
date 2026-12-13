import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CartCheckoutDrawer from './components/CartCheckoutDrawer';
import DropBuildMenu from './components/DropBuildMenu';
import Header from './components/Header';
import KitchenAndBranches from './components/KitchenAndBranches';
import ShopCatalog from './components/ShopCatalog';
import { PRODUCTS, formatEgp } from './data/menuData';
import type {
  AppView,
  CartItem,
  OrderRecord,
  Product,
  ProductAddon,
  ProductCategory,
} from './types';

const CART_STORAGE_KEY = 'seoul_street_eg_cart_v1';
const ORDERS_STORAGE_KEY = 'seoul_street_eg_orders_v1';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('menu');
  const [activeSection, setActiveSection] = useState<number>(0);
  const [shopCategory, setShopCategory] = useState<ProductCategory>('all');
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadStoredJson<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadStoredJson<OrderRecord[]>(ORDERS_STORAGE_KEY, [])
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const goToRef = useRef<(i: number) => void>(() => {});
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore quota errors
    }
  }, [orders]);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  }, []);

  const addToCart = useCallback(
    (
      product: Product,
      quantity: number,
      options?: {
        selectedSauce?: string;
        selectedSpice?: string;
        selectedAddons?: ProductAddon[];
      }
    ) => {
      const selectedAddons = options?.selectedAddons ?? [];
      const addonsExtra = selectedAddons.reduce((s, a) => s + a.priceEgp, 0);
      const unitPriceEgp = product.priceEgp + addonsExtra;
      const addonIds = selectedAddons
        .map((a) => a.id)
        .sort()
        .join(',');
      const cartKey = `${product.id}|${options?.selectedSauce ?? ''}|${
        options?.selectedSpice ?? ''
      }|${addonIds}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.cartKey === cartKey);
        if (existing) {
          return prev.map((item) =>
            item.cartKey === cartKey
              ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
              : item
          );
        }
        return [
          ...prev,
          {
            cartKey,
            productId: product.id,
            nameAr: product.shortTitleAr,
            image: product.image,
            unitPriceEgp,
            quantity,
            selectedSauce: options?.selectedSauce,
            selectedSpice: options?.selectedSpice,
            selectedAddons,
          },
        ];
      });

      showToast(
        `تمت إضافة ${product.shortTitleAr} (${formatEgp(unitPriceEgp * quantity)}) إلى السلة`
      );
    },
    [showToast]
  );

  const handleAddSignatureDish = useCallback(
    (productId: string, quantity: number, selectedSauce?: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;
      addToCart(product, quantity, {
        selectedSauce,
        selectedSpice: product.spiceLevels[0],
        selectedAddons: [],
      });
    },
    [addToCart]
  );

  const handleUpdateQty = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const handlePlaceOrder = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev].slice(0, 15));
  }, []);

  const registerGoTo = useCallback((fn: (i: number) => void) => {
    goToRef.current = fn;
  }, []);

  const handleSelectSection = useCallback((idx: number) => {
    goToRef.current(idx);
  }, []);

  const handleBrowseCategory = useCallback((cat: ProductCategory) => {
    setShopCategory(cat);
    setView('shop');
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  return (
    <div className="min-h-screen bg-[#0c0b0b] text-[#efe3cf]">
      <Header
        view={view}
        onChangeView={(nextView) => {
          setView(nextView);
          if (nextView === 'shop') setShopCategory('all');
        }}
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {view === 'menu' && (
        <DropBuildMenu
          activeSection={activeSection}
          onActiveSectionChange={setActiveSection}
          isOverlayOpen={isCartOpen}
          onAddSignatureDish={handleAddSignatureDish}
          onBrowseCategory={handleBrowseCategory}
          registerGoTo={registerGoTo}
        />
      )}

      {view === 'shop' && (
        <ShopCatalog
          initialCategory={shopCategory}
          onCategoryChange={setShopCategory}
          onAddToCart={addToCart}
          onBackToInteractiveMenu={() => setView('menu')}
        />
      )}

      {(view === 'kitchen' || view === 'visit') && (
        <KitchenAndBranches mode={view} onNavigate={setView} />
      )}

      <CartCheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        orders={orders}
        onPlaceOrder={handlePlaceOrder}
        onGoToShop={() => setView('shop')}
      />

      {/* Non-intrusive Add-to-Cart Toast */}
      {toastMsg && !isCartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-40 max-w-sm bg-[#1a1614] border border-[#b9803a]/50 text-[#efe3cf] px-4 py-3 rounded-xl shadow-2xl flex items-center justify-between gap-4"
        >
          <span className="text-xs sm:text-sm">{toastMsg}</span>
          <button
            type="button"
            onClick={() => {
              setToastMsg(null);
              setIsCartOpen(true);
            }}
            className="text-xs font-bold text-[#b9803a] hover:underline whitespace-nowrap shrink-0"
          >
            عرض السلة
          </button>
        </div>
      )}
    </div>
  );
}
