import React, { useEffect, useState } from 'react';
import { Product, formatEGP } from '../data/products';
import { X, Minus, Plus, Heart, Truck, ShieldCheck, CreditCard } from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  isWished: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantId: string, quantity: number) => void;
  onBuyNow: (product: Product, variantId: string, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isWished,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}) => {
  const [variantId, setVariantId] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setVariantId(product.variants[0]?.id || '');
      setQty(1);
    }
  }, [product]);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === variantId) || product.variants[0];
  const unitPrice = product.priceEgp + (selectedVariant?.priceDelta || 0);
  const totalPrice = unitPrice * qty;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#162547] border border-white/15 shadow-2xl grid md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق النافذة"
          className="absolute top-4 left-4 z-10 w-10 h-10 flex items-center justify-center bg-[#152445]/85 border border-white/20 text-white hover:border-[#b9acd8] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left/Right Media Column */}
        <div className="md:col-span-6 bg-[#203360] relative min-h-[260px] md:min-h-[460px]">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            style={
              product.imagePosition
                ? { objectPosition: product.imagePosition }
                : undefined
            }
            className="w-full h-full object-cover"
          />
        </div>

        {/* Contiguous Purchase Module */}
        <div className="md:col-span-6 p-6 md:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#b9acd8] mb-2">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#e8e7ee]/70">{product.inspiredBy}</span>
            </div>

            <h2 className="font-ruqaa text-3xl text-white leading-snug mb-2">
              {product.name}
            </h2>

            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-2xl font-bold text-white tabular-nums">
                {formatEGP(unitPrice)}
              </span>
              {product.originalPriceEgp && (
                <span className="text-sm text-[#e8e7ee]/45 line-through tabular-nums">
                  {formatEGP(product.originalPriceEgp)}
                </span>
              )}
              <span className="text-xs text-emerald-300">متوفر للشحن الفوري</span>
            </div>

            <p className="text-sm text-[#e8e7ee]/80 leading-relaxed mb-5">
              {product.description}
            </p>

            {/* Variant Selector */}
            <div className="mb-5">
              <div className="text-xs text-[#e8e7ee]/70 mb-2">
                التشطيب / المقاس:{' '}
                <strong className="text-white">{selectedVariant?.label}</strong>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const active = v.id === selectedVariant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantId(v.id)}
                      className={`inline-flex items-center gap-2 px-3 py-2 text-xs border transition-colors ${
                        active
                          ? 'bg-[#b9acd8]/20 border-[#b9acd8] text-white font-semibold'
                          : 'border-white/15 text-[#e8e7ee]/80 hover:border-white/40'
                      }`}
                    >
                      {v.swatch && (
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/30"
                          style={{ backgroundColor: v.swatch }}
                        />
                      )}
                      <span>{v.label}</span>
                      {v.priceDelta !== 0 && (
                        <span className="text-[#b9acd8] tabular-nums">
                          ({v.priceDelta > 0 ? '+' : ''}
                          {formatEGP(v.priceDelta)})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Specs */}
            <div className="space-y-2 py-4 border-y border-white/10 text-xs text-[#e8e7ee]/80 mb-5">
              <div className="flex justify-between gap-4">
                <span className="text-[#e8e7ee]/55 shrink-0">الأبعاد</span>
                <span className="text-left">{product.dimensions}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#e8e7ee]/55 shrink-0">الخامات</span>
                <span className="text-left">{product.material}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#e8e7ee]/55 shrink-0">التوصيل</span>
                <span className="text-left">{product.leadTime}</span>
              </div>
            </div>

            {/* Installment & Local Payment Note */}
            <div className="grid grid-cols-3 gap-2 text-[11px] text-[#e8e7ee]/75 mb-6">
              <div className="flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#b9acd8] shrink-0" />
                <span>فاليو {formatEGP(Math.ceil(totalPrice / 12))}/شهر</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#b9acd8] shrink-0" />
                <span>شحن لجميع المحافظات</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#b9acd8] shrink-0" />
                <span>ضمان سنتين</span>
              </div>
            </div>
          </div>

          {/* Quantity + CTAs */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-white/20 bg-[#1c2f59]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-11 flex items-center justify-center hover:bg-white/10"
                  aria-label="تقليل الكمية"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  className="w-10 h-11 flex items-center justify-center hover:bg-white/10"
                  aria-label="زيادة الكمية"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedVariant?.id || '', qty);
                  onClose();
                }}
                className="flex-1 h-11 bg-[#b9acd8] text-[#1f2f5c] font-bold text-sm hover:brightness-105 transition"
              >
                أضف للسلة · {formatEGP(totalPrice)}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="المفضلة"
                className={`w-11 h-11 flex items-center justify-center border transition-colors ${
                  isWished
                    ? 'bg-[#b9acd8]/20 border-[#b9acd8] text-[#b9acd8]'
                    : 'border-white/20 text-white hover:border-white/50'
                }`}
              >
                <Heart className="w-4 h-4" fill={isWished ? 'currentColor' : 'none'} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onBuyNow(product, selectedVariant?.id || '', qty);
                onClose();
              }}
              className="w-full h-11 border border-white/40 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
            >
              شراء فوري وإتمام الدفع بالجنيه المصري
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
