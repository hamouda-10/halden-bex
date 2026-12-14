import React, { useMemo, useState } from 'react';
import {
  CATEGORIES,
  FREE_SHIPPING_THRESHOLD,
  PAYMENT_METHODS,
  PRODUCTS,
  Product,
  ProductCategory,
  formatEGP,
} from '../data/products';
import {
  ArrowUp,
  Check,
  Heart,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  User,
  Eye,
  Plus,
} from 'lucide-react';

interface StorefrontSectionProps {
  storefrontRef: React.RefObject<HTMLElement | null>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  isStickyBarVisible: boolean;
  cartCount: number;
  ordersCount: number;
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product, variantId?: string) => void;
  onSelectProduct: (product: Product) => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenBooking: () => void;
  onReturnToTop: () => void;
}

type SortKey = 'featured' | 'price_asc' | 'price_desc';

export const StorefrontSection: React.FC<StorefrontSectionProps> = ({
  storefrontRef,
  searchInputRef,
  isStickyBarVisible,
  cartCount,
  ordersCount,
  wishlist,
  onToggleWishlist,
  onQuickAdd,
  onSelectProduct,
  onOpenCart,
  onOpenOrders,
  onOpenBooking,
  onReturnToTop,
}) => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedSwatches, setSelectedSwatches] = useState<Record<string, string>>({});

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.inspiredBy.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.priceEgp - b.priceEgp);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.priceEgp - a.priceEgp);
    }
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [activeCategory, searchQuery, sortBy]);

  const handleCardAdd = (product: Product) => {
    const variantId = selectedSwatches[product.id] || product.variants[0]?.id;
    onQuickAdd(product, variantId);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  };

  return (
    <section
      id="storefront"
      ref={storefrontRef}
      className="relative z-20 min-h-screen bg-[#152445] text-white border-t border-white/15"
    >
      {/* Sticky Top Bar inside Storefront */}
      <header
        className={`sticky top-0 z-30 border-b border-white/10 bg-[#152445]/92 backdrop-blur-xl transition-opacity duration-300 ${
          isStickyBarVisible ? 'opacity-100' : 'opacity-95'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-5 md:px-10 h-18 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={onReturnToTop}
            className="font-ruqaa text-2xl md:text-3xl text-white whitespace-nowrap shrink-0 hover:text-[#b9acd8] transition-colors"
          >
            هالدين بيكس
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#e8e7ee]/85"
            aria-label="أقسام المتجر"
          >
            <button
              type="button"
              onClick={onReturnToTop}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowUp className="w-3.5 h-3.5 text-[#b9acd8]" />
              <span>رحلة البرج</span>
            </button>
            <a
              href="#catalog"
              onClick={() => setActiveCategory('furniture')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              الأثاث الجبلي
            </a>
            <a
              href="#catalog"
              onClick={() => setActiveCategory('lighting')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              الإضاءة المعمارية
            </a>
            <a
              href="#payments-egypt"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              طرق الدفع المحلية
            </a>
          </nav>

          {/* Zone 3: Primary Actions (Orders + Cart) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenOrders}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs md:text-sm text-[#e8e7ee]/90 hover:text-white border border-white/15 hover:border-white/35 transition-colors whitespace-nowrap shrink-0"
              aria-label="طلباتي والمفضلة"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">طلباتي</span>
              {ordersCount > 0 && (
                <span className="text-[#b9acd8] font-bold tabular-nums">({ordersCount})</span>
              )}
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-bold bg-[#b9acd8] text-[#1f2f5c] hover:brightness-105 transition whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>السلة</span>
              <span className="tabular-nums">({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Storefront Hero Banner */}
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 pt-14 md:pt-20 pb-10">
        <div className="grid lg:grid-cols-12 gap-10 items-end border-b border-white/10 pb-12">
          <div className="lg:col-span-8">
            <p className="font-ruqaa text-2xl md:text-3xl text-[#b9acd8] mb-3">
              متجر هالدين بيكس للمقتنيات المعمارية
            </p>
            <h2 className="font-ruqaa text-4xl sm:text-5xl md:text-6xl leading-[1.22] text-white text-balance">
              اقتنِ دفء العمارة الجبلية داخل منزلك.
            </h2>
            <p className="mt-5 text-base md:text-lg text-[#e8e7ee]/80 max-w-2xl leading-relaxed">
              مجموعة حصرية من الأثاث الجبلي، الإضاءة النحاسية، المدافئ الحجرية، والمنسوجات
              المستوحاة مباشرة من طوابق برج هالدين بيكس — متاحة الآن للشراء في مصر بأسعار
              شفافة بالجنيه المصري وتوصيل مؤمّن لجميع المحافظات.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3 text-sm text-[#e8e7ee]/85 border-t lg:border-t-0 lg:border-r border-white/10 pt-6 lg:pt-0 lg:pr-8">
            <div className="flex items-center justify-between py-1.5 border-b border-white/10">
              <span className="text-[#e8e7ee]/65">العملة المعتمدة</span>
              <span className="font-semibold text-white">الجنيه المصري (ج.م) شامل الضريبة</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-white/10">
              <span className="text-[#e8e7ee]/65">الشحن المجاني</span>
              <span className="font-semibold text-[#b9acd8] tabular-nums">
                للطلبات فوق {formatEGP(FREE_SHIPPING_THRESHOLD)}
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-[#e8e7ee]/65">خيارات السداد</span>
              <span className="font-semibold text-white">
                إنستا باي · فودافون كاش · فوري · فاليو
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Filter, Search & Sort Controls */}
      <div id="catalog" className="max-w-[1320px] mx-auto px-5 md:px-10 pb-20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-10">
          {/* Category Segmented Controls */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
            role="tablist"
            aria-label="تصفية حسب الفئة"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-[#b9acd8] text-[#1f2f5c] border-[#b9acd8] font-bold'
                      : 'bg-[#1d2f57]/60 text-[#e8e7ee]/85 border-white/12 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#e8e7ee]/55 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن كنبة، ثريا، مدفأة..."
                className="w-full h-11 pr-10 pl-4 bg-[#1c2e55] border border-white/15 text-sm text-white placeholder:text-[#e8e7ee]/45 focus:outline-none focus:border-[#b9acd8]"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-[#e8e7ee]/60 absolute right-3.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="ترتيب المنتجات"
                className="h-11 pr-10 pl-8 bg-[#1c2e55] border border-white/15 text-sm text-white focus:outline-none focus:border-[#b9acd8] appearance-none cursor-pointer"
              >
                <option value="featured">الأكثر تميزاً</option>
                <option value="price_asc">السعر: من الأقل للأعلى</option>
                <option value="price_desc">السعر: من الأعلى للأقل</option>
              </select>
            </div>
          </div>
        </div>

        {/* Result Count Metadata */}
        <div className="flex items-center justify-between text-xs text-[#e8e7ee]/65 mb-6">
          <span>
            عرض <strong className="text-white tabular-nums">{filteredProducts.length}</strong> قطعة
            من إجمالي <span className="tabular-nums">{PRODUCTS.length}</span> منتج
          </span>
          {(activeCategory !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="text-[#b9acd8] hover:underline"
            >
              إعادة ضبط الفلاتر
            </button>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border border-white/10 bg-[#1a2b50]/60">
            <p className="font-ruqaa text-3xl text-white mb-2">لا توجد نتائج مطابقة</p>
            <p className="text-sm text-[#e8e7ee]/70 mb-5">
              جرّب البحث بكلمة أخرى أو تصفح جميع فئات مجموعة هالدين بيكس.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 bg-[#b9acd8] text-[#1f2f5c] text-sm font-bold"
            >
              عرض كل المنتجات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => {
              const activeVarId =
                selectedSwatches[product.id] || product.variants[0]?.id;
              const activeVar =
                product.variants.find((v) => v.id === activeVarId) ||
                product.variants[0];
              const livePrice = product.priceEgp + (activeVar?.priceDelta || 0);
              const isWished = wishlist.includes(product.id);
              const isAdded = recentlyAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col bg-[#1b2d54] border border-white/10 hover:border-[#b9acd8]/45 transition-all duration-200 hover:-translate-y-0.5"
                >
                  {/* 4:3 Product Media */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#24396b]">
                    {failedImages[product.id] ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#24396b] to-[#162445]">
                        <span className="font-ruqaa text-2xl text-[#b9acd8] mb-2">
                          هالدين بيكس
                        </span>
                        <span className="text-sm text-white/85">{product.name}</span>
                      </div>
                    ) : (
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        style={
                          product.imagePosition
                            ? { objectPosition: product.imagePosition }
                            : undefined
                        }
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                        }
                        onClick={() => onSelectProduct(product)}
                        className="w-full h-full object-cover cursor-pointer transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}

                    {/* Top Subtle Action Overlay */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={isWished ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                        className={`w-9 h-9 flex items-center justify-center backdrop-blur-md border transition-colors ${
                          isWished
                            ? 'bg-[#b9acd8] text-[#1f2f5c] border-[#b9acd8]'
                            : 'bg-[#152445]/75 text-white border-white/20 hover:border-white/50'
                        }`}
                      >
                        <Heart
                          className="w-4 h-4"
                          fill={isWished ? 'currentColor' : 'none'}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        aria-label="عرض التفاصيل"
                        className="w-9 h-9 flex items-center justify-center bg-[#152445]/75 text-white border border-white/20 hover:border-white/50 backdrop-blur-md transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Card Body — Clean Unboxed Metadata */}
                  <div className="flex flex-col flex-1 p-5">
                    <div className="flex items-center gap-2 text-xs text-[#b9acd8]/90 mb-2">
                      <span>{product.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#e8e7ee]/65 truncate">
                        {product.inspiredBy}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white leading-snug mb-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-right hover:text-[#b9acd8] transition-colors"
                      >
                        {product.name}
                      </button>
                    </h3>

                    <p className="text-sm text-[#e8e7ee]/70 line-clamp-2 leading-relaxed mb-4">
                      {product.subtitle}
                    </p>

                    {/* Variant Swatches */}
                    {product.variants.length > 0 && (
                      <div className="flex items-center gap-2 mb-5">
                        {product.variants.map((v) => {
                          const isSelected = activeVar?.id === v.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() =>
                                setSelectedSwatches((prev) => ({
                                  ...prev,
                                  [product.id]: v.id,
                                }))
                              }
                              title={v.label}
                              className={`flex items-center gap-1.5 px-2 py-1 text-xs border transition-colors ${
                                isSelected
                                  ? 'border-[#b9acd8] text-white bg-white/10'
                                  : 'border-white/15 text-[#e8e7ee]/70 hover:border-white/35'
                              }`}
                            >
                              {v.swatch && (
                                <span
                                  className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                                  style={{ backgroundColor: v.swatch }}
                                />
                              )}
                              <span>{v.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Price Baseline & Quick Add */}
                    <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                      <div className="flex flex-col">
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-bold text-white tabular-nums">
                            {formatEGP(livePrice)}
                          </span>
                          {product.originalPriceEgp && (
                            <span className="text-xs text-[#e8e7ee]/45 line-through tabular-nums">
                              {formatEGP(product.originalPriceEgp)}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#e8e7ee]/60 tabular-nums">
                          أو {formatEGP(Math.ceil(livePrice / 12))} / شهر بدون فوائد
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCardAdd(product)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                          isAdded
                            ? 'bg-emerald-300 text-[#12263a]'
                            : 'bg-[#b9acd8] text-[#1f2f5c] hover:brightness-105'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>تمت الإضافة</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            <span>أضف للسلة</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Egyptian Payment Methods & Craftsmanship Assurance Section */}
      <div
        id="payments-egypt"
        className="border-t border-white/10 bg-[#12203e] py-16 md:py-20"
      >
        <div className="max-w-[1320px] mx-auto px-5 md:px-10">
          <div className="max-w-2xl mb-12">
            <p className="font-ruqaa text-2xl text-[#b9acd8] mb-2">
              دفع محلي مرن بالجنيه المصري
            </p>
            <h3 className="font-ruqaa text-3xl md:text-4xl text-white leading-snug">
              ست وسائل دفع مصرية موثوقة لتجربة شراء سلسة.
            </h3>
            <p className="mt-3 text-sm md:text-base text-[#e8e7ee]/75 leading-relaxed">
              سواء فضّلت التحويل اللحظي عبر إنستا باي، المحافظ الإلكترونية، الدفع نقداً
              عند الاستلام، أو التقسيط الميسّر عبر فاليو — جميع الأسعار والفواتير تصدر
              بالجنيه المصري بدون أي رسوم عملة أجنبية.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PAYMENT_METHODS.map((pm, idx) => (
              <div
                key={pm.id}
                className="p-6 bg-[#18294d] border border-white/10 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#b9acd8] mb-3">
                    <span className="tabular-nums">0{idx + 1}</span>
                    <span>{pm.badge}</span>
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">{pm.title}</h4>
                  <p className="text-sm text-[#e8e7ee]/70 leading-relaxed">
                    {pm.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Clean Architectural Footer */}
      <footer className="border-t border-white/10 bg-[#0f1b35] py-12">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <span className="font-ruqaa text-3xl text-white block mb-2">هالدين بيكس</span>
            <p className="text-sm text-[#e8e7ee]/65 max-w-md">
              صالة عرض القاهرة الجديدة — التجمع الخامس · خدمة عملاء يومياً من ١٠ صباحاً
              حتى ١٠ مساءً بتوقيت القاهرة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#e8e7ee]/80">
            <button
              type="button"
              onClick={onReturnToTop}
              className="hover:text-[#b9acd8] transition-colors"
            >
              العودة لرحلة البرج
            </button>
            <button
              type="button"
              onClick={onOpenBooking}
              className="hover:text-[#b9acd8] transition-colors"
            >
              حجز معاينة خاصة
            </button>
            <button
              type="button"
              onClick={onOpenOrders}
              className="hover:text-[#b9acd8] transition-colors"
            >
              متابعة الطلبات
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className="hover:text-[#b9acd8] transition-colors"
            >
              سلة التسوق ({cartCount})
            </button>
          </div>
        </div>
        <div className="max-w-[1320px] mx-auto px-5 md:px-10 mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#e8e7ee]/50">
          <span>© ٢٠٢٦ هالدين بيكس للمساكن والمقتنيات المعمارية. جميع الحقوق محفوظة.</span>
          <span>الأسعار بالجنيه المصري (ج.م) · شحن مؤمّن لجميع المحافظات</span>
        </div>
      </footer>
    </section>
  );
};
