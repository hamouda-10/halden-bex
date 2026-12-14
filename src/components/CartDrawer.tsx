import React, { useState } from 'react';
import { FREE_SHIPPING_THRESHOLD, formatEGP } from '../data/products';
import { HydratedCartItem } from '../types';
import { X, Minus, Plus, Trash2, ShoppingBag, Tag, ArrowLeft } from 'lucide-react';

interface CartDrawerProps {
  open: boolean;
  items: HydratedCartItem[];
  promoCode: string;
  discountAmount: number;
  onClose: () => void;
  onUpdateQty: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onApplyPromo: (code: string) => { ok: boolean; message: string };
  onProceedCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  promoCode,
  discountAmount,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onApplyPromo,
  onProceedCheckout,
}) => {
  const [codeInput, setCodeInput] = useState(promoCode);
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const estimatedShipping = subtotal === 0 || remainingForFree === 0 ? 0 : 250;
  const total = Math.max(0, subtotal - discountAmount + estimatedShipping);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onApplyPromo(codeInput);
    setPromoMsg({ ok: res.ok, text: res.message });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="سلة التسوق"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#152445] border-r border-white/15 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#b9acd8]" />
            <h2 className="font-ruqaa text-2xl text-white">سلة التسوق</h2>
            <span className="text-xs text-[#e8e7ee]/65 tabular-nums">
              ({items.reduce((s, i) => s + i.quantity, 0)} قطعة)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="p-2 text-white/75 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {items.length > 0 && (
          <div className="px-6 py-3.5 bg-[#1b2d54] border-b border-white/10">
            <div className="text-xs text-[#e8e7ee]/90 mb-2">
              {remainingForFree === 0 ? (
                <span className="text-emerald-300 font-semibold">
                  مبروك! طلبك مؤهل للشحن المجاني المؤمّن داخل مصر.
                </span>
              ) : (
                <span>
                  أضف منتجات بقيمة{' '}
                  <strong className="text-[#b9acd8] tabular-nums">
                    {formatEGP(remainingForFree)}
                  </strong>{' '}
                  للحصول على شحن مجاني.
                </span>
              )}
            </div>
            <div className="h-1.5 bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#b9acd8] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Itemized List */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#b9acd8]/50 mb-4" />
              <p className="font-ruqaa text-2xl text-white mb-2">سلة التسوق فارغة</p>
              <p className="text-sm text-[#e8e7ee]/65 max-w-xs mb-6">
                استكشف مجموعة الأثاث الجبلي والإضاءة المعمارية المستوحاة من هالدين بيكس.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-[#b9acd8] text-[#1f2f5c] font-bold text-sm"
              >
                متابعة التسوق
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.product.id}-${item.variant.id}`}
                className="flex gap-4 pb-4 border-b border-white/10"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 object-cover bg-[#24396b] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-white leading-snug line-clamp-2">
                      {item.product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.product.id, item.variant.id)}
                      aria-label="حذف المنتج"
                      className="text-white/45 hover:text-rose-300 p-1 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#e8e7ee]/60 mt-0.5">{item.variant.label}</p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-white/15 bg-[#1b2d54]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.product.id, item.variant.id, -1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-white/10"
                        aria-label="تقليل الكمية"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.product.id, item.variant.id, 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-white/10"
                        aria-label="زيادة الكمية"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-white tabular-nums">
                      {formatEGP(item.lineTotal)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-white/15 bg-[#111f3d] space-y-4">
            {/* Promo Code */}
            <form onSubmit={handlePromoSubmit} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#e8e7ee]/50 absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="كود الخصم (جرّب HALDEN10)"
                    className="w-full h-10 pr-9 pl-3 bg-[#1a2b50] border border-white/15 text-xs text-white placeholder:text-[#e8e7ee]/40 focus:outline-none focus:border-[#b9acd8]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 h-10 border border-white/25 text-xs font-semibold hover:bg-white/10 transition"
                >
                  تطبيق
                </button>
              </div>
              {promoMsg && (
                <p
                  className={`text-xs ${
                    promoMsg.ok ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {promoMsg.text}
                </p>
              )}
            </form>

            {/* Breakdown */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#e8e7ee]/75">
                <span>المجموع الفرعي</span>
                <span className="tabular-nums">{formatEGP(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-300">
                  <span>الخصم ({promoCode})</span>
                  <span className="tabular-nums">-{formatEGP(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#e8e7ee]/75">
                <span>الشحن المبدئي (القاهرة / الجيزة)</span>
                <span className="tabular-nums">
                  {estimatedShipping === 0 ? 'مجاني' : formatEGP(estimatedShipping)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-white/10 text-base font-bold text-white">
                <span>الإجمالي التقديري</span>
                <span className="tabular-nums text-[#b9acd8]">{formatEGP(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full h-12 bg-[#b9acd8] text-[#1f2f5c] font-bold text-sm flex items-center justify-center gap-2 hover:brightness-105 transition"
            >
              <span>إتمام الطلب واختيار وسيلة الدفع</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
