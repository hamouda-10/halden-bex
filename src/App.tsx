import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlpineTowerRide } from './components/AlpineTowerRide';
import { StorefrontSection } from './components/StorefrontSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { BookingModal, OrdersWishlistDrawer } from './components/Overlays';
import { PRODUCTS, Product } from './data/products';
import { CartItem, HydratedCartItem, OrderRecord, ViewingBooking } from './types';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const storefrontRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [inStorefront, setInStorefront] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() =>
    loadStorage<CartItem[]>('hp_cart_v1', [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadStorage<string[]>('hp_wishlist_v1', [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadStorage<OrderRecord[]>('hp_orders_v1', [])
  );
  const [bookings, setBookings] = useState<ViewingBooking[]>(() =>
    loadStorage<ViewingBooking[]>('hp_bookings_v1', [])
  );

  const [promoCode, setPromoCode] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('hp_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('hp_wishlist_v1', JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('hp_orders_v1', JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('hp_bookings_v1', JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  const hydratedCart: HydratedCartItem[] = useMemo(() => {
    return cart
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        const variant =
          product.variants.find((v) => v.id === item.variantId) || product.variants[0];
        const unitPrice = product.priceEgp + (variant?.priceDelta || 0);
        return {
          product,
          variant,
          quantity: item.quantity,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      })
      .filter((x): x is HydratedCartItem => x !== null);
  }, [cart]);

  const cartCount = useMemo(
    () => hydratedCart.reduce((sum, i) => sum + i.quantity, 0),
    [hydratedCart]
  );

  const subtotal = useMemo(
    () => hydratedCart.reduce((sum, i) => sum + i.lineTotal, 0),
    [hydratedCart]
  );

  const discountAmount = useMemo(() => {
    const clean = promoCode.trim().toUpperCase();
    if (!clean || subtotal === 0) return 0;
    if (clean === 'HALDEN10') return Math.round(subtotal * 0.1);
    if (clean === 'ALPINE500') return Math.min(subtotal, 500);
    return 0;
  }, [promoCode, subtotal]);

  const addToCart = useCallback(
    (product: Product, variantId?: string, quantity = 1) => {
      const targetVarId = variantId || product.variants[0]?.id || 'default';
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.variantId === targetVarId
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
          return next;
        }
        return [...prev, { productId: product.id, variantId: targetVarId, quantity }];
      });
      showToast(`تمت إضافة "${product.name}" إلى السلة`);
    },
    [showToast]
  );

  const handleBuyNow = useCallback(
    (product: Product, variantId: string, quantity: number) => {
      addToCart(product, variantId, quantity);
      setCheckoutOpen(true);
    },
    [addToCart]
  );

  const updateCartQty = useCallback(
    (productId: string, variantId: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((it) =>
            it.productId === productId && it.variantId === variantId
              ? { ...it, quantity: it.quantity + delta }
              : it
          )
          .filter((it) => it.quantity > 0)
      );
    },
    []
  );

  const removeCartItem = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((it) => !(it.productId === productId && it.variantId === variantId))
    );
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'تمت الإزالة من المفضلة' : 'تم الحفظ في المفضلة');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const applyPromo = useCallback((rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) {
      setPromoCode('');
      return { ok: false, message: 'يرجى إدخال كود الخصم أولاً.' };
    }
    if (clean === 'HALDEN10') {
      setPromoCode('HALDEN10');
      return { ok: true, message: 'تم تفعيل خصم ١٠٪ على إجمالي السلة بنجاح.' };
    }
    if (clean === 'ALPINE500') {
      setPromoCode('ALPINE500');
      return { ok: true, message: 'تم تفعيل خصم ٥٠٠ ج.م على طلبك بنجاح.' };
    }
    return {
      ok: false,
      message: 'كود الخصم غير صحيح. جرّب HALDEN10 لخصم ١٠٪ أو ALPINE500 لخصم ٥٠٠ ج.م.',
    };
  }, []);

  const jumpToShop = useCallback((focusSearch = false) => {
    storefrontRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (focusSearch) {
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 650);
    }
  }, []);

  const returnToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openProductById = useCallback((productId: string) => {
    const found = PRODUCTS.find((p) => p.id === productId);
    if (found) setSelectedProduct(found);
  }, []);

  const handleOrderComplete = useCallback(
    (order: OrderRecord) => {
      setOrders((prev) => [order, ...prev]);
      setCart([]);
      setPromoCode('');
      showToast(`تم تأكيد طلبك بنجاح رقم ${order.id}`);
    },
    [showToast]
  );

  const handleConfirmBooking = useCallback(
    (booking: ViewingBooking) => {
      setBookings((prev) => [booking, ...prev]);
      showToast(`تم تأكيد حجز المعاينة رقم ${booking.id}`);
    },
    [showToast]
  );

  return (
    <div id="top" className="min-h-screen bg-[#1d2f57] text-white">
      {/* 1. Scroll-Driven Alpine Tower Ride Hero Experience */}
      <AlpineTowerRide
        cartCount={cartCount}
        ordersCount={orders.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenBooking={() => setBookingOpen(true)}
        onJumpToShop={jumpToShop}
        onOpenProductById={openProductById}
        onStorefrontVisibilityChange={setInStorefront}
      />

      {/* 2. Integrated Arabic Luxury Storefront (EGP + Egyptian Local Payments) */}
      <StorefrontSection
        storefrontRef={storefrontRef}
        searchInputRef={searchInputRef}
        isStickyBarVisible={inStorefront}
        cartCount={cartCount}
        ordersCount={orders.length}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
        onQuickAdd={(product, variantId) => addToCart(product, variantId, 1)}
        onSelectProduct={setSelectedProduct}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenBooking={() => setBookingOpen(true)}
        onReturnToTop={returnToTop}
      />

      {/* 3. Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        isWished={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={toggleWishlist}
        onAddToCart={addToCart}
        onBuyNow={handleBuyNow}
      />

      <CartDrawer
        open={cartOpen}
        items={hydratedCart}
        promoCode={promoCode}
        discountAmount={discountAmount}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onApplyPromo={applyPromo}
        onProceedCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={hydratedCart}
        discountAmount={discountAmount}
        onClose={() => setCheckoutOpen(false)}
        onOrderComplete={handleOrderComplete}
      />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        onConfirmBooking={handleConfirmBooking}
      />

      <OrdersWishlistDrawer
        open={ordersOpen}
        orders={orders}
        bookings={bookings}
        wishlistIds={wishlist}
        onClose={() => setOrdersOpen(false)}
        onToggleWishlist={toggleWishlist}
        onSelectProduct={setSelectedProduct}
      />

      {/* Subtle Bottom Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 bg-[#152445]/95 border border-[#b9acd8]/60 text-sm text-white shadow-2xl backdrop-blur-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
