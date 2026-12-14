import React, { useState } from 'react';
import { PRODUCTS, Product, formatEGP } from '../data/products';
import { OrderRecord, ViewingBooking } from '../types';
import { X, CheckCircle2, Heart, Package, Calendar, Trash2 } from 'lucide-react';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  onConfirmBooking: (booking: ViewingBooking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  open,
  onClose,
  onConfirmBooking,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [unitType, setUnitType] = useState('إقامة ٣ غرف نوم — الطابق ٣٢ (٢٤٥ م²)');
  const [date, setDate] = useState('2026-12-20');
  const [timeSlot, setTimeSlot] = useState('٠٥:٠٠ مساءً (وقت الغروب)');
  const [done, setDone] = useState<ViewingBooking | null>(null);
  const [err, setErr] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setErr('يرجى إدخال اسمك الكامل.');
      return;
    }
    const cleanPhone = phone.replace(/\s|-/g, '');
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setErr('يرجى إدخال رقم موبايل مصري صحيح.');
      return;
    }
    setErr('');
    const record: ViewingBooking = {
      id: `VW-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      phone: phone.trim(),
      unitType,
      date,
      timeSlot,
      createdAt: new Date().toLocaleDateString('ar-EG'),
    };
    setDone(record);
    onConfirmBooking(record);
  };

  const closeReset = () => {
    setDone(null);
    setErr('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="حجز معاينة خاصة"
      onClick={closeReset}
    >
      <div
        className="w-full max-w-lg bg-[#152445] border border-white/15 p-6 md:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
          <div>
            <p className="text-xs text-[#b9acd8]">هالدين بيكس · جولة خاصة</p>
            <h2 className="font-ruqaa text-3xl text-white">احجز معاينة خاصة</h2>
          </div>
          <button
            type="button"
            onClick={closeReset}
            aria-label="إغلاق"
            className="p-2 text-white/70 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {done ? (
          <div className="space-y-5 text-center py-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-300 mx-auto" />
            <div>
              <h3 className="font-ruqaa text-2xl text-white mb-1">
                تم تأكيد موعد المعاينة
              </h3>
              <p className="text-sm text-[#e8e7ee]/75">
                رقم الحجز <strong className="text-[#b9acd8] tabular-nums">{done.id}</strong> —
                سيتواصل معك مستشار هالدين بيكس على الرقم {done.phone}.
              </p>
            </div>
            <div className="p-4 bg-[#1b2e57] border border-white/10 text-xs text-right space-y-1.5 text-[#e8e7ee]/85">
              <p>الوحدة المختارة: {done.unitType}</p>
              <p>التاريخ والوقت: {done.date} · {done.timeSlot}</p>
            </div>
            <button
              type="button"
              onClick={closeReset}
              className="w-full h-11 bg-[#b9acd8] text-[#1f2f5c] font-bold text-sm"
            >
              حسناً
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {err && (
              <div className="p-3 bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs">
                {err}
              </div>
            )}
            <div>
              <label className="block text-xs text-[#e8e7ee]/75 mb-1.5">الاسم الكامل</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم الكامل"
                className="w-full h-11 px-3.5 bg-[#1c2f59] border border-white/15 text-sm text-white focus:outline-none focus:border-[#b9acd8]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#e8e7ee]/75 mb-1.5">رقم الهاتف المصري</label>
              <input
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="010XXXXXXXX"
                className="w-full h-11 px-3.5 bg-[#1c2f59] border border-white/15 text-sm text-white text-left focus:outline-none focus:border-[#b9acd8] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#e8e7ee]/75 mb-1.5">نوع الجناح أو المعرض</label>
              <select
                value={unitType}
                onChange={(e) => setUnitType(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#1c2f59] border border-white/15 text-sm text-white focus:outline-none focus:border-[#b9acd8]"
              >
                <option>إقامة ٣ غرف نوم — الطابق ٣٢ (٢٤٥ م²)</option>
                <option>بنتهاوس الغروب — الطابق ٤٨ (٣٨٠ م²)</option>
                <option>زيارة صالة عرض الأثاث والإضاءة — القاهرة الجديدة</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#e8e7ee]/75 mb-1.5">التاريخ المفضّل</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 px-3 bg-[#1c2f59] border border-white/15 text-sm text-white focus:outline-none focus:border-[#b9acd8]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#e8e7ee]/75 mb-1.5">الفترة</label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full h-11 px-3 bg-[#1c2f59] border border-white/15 text-sm text-white focus:outline-none focus:border-[#b9acd8]"
                >
                  <option>١١:٠٠ صباحاً</option>
                  <option>٠٢:٠٠ ظهراً</option>
                  <option>٠٥:٠٠ مساءً (وقت الغروب)</option>
                  <option>٠٨:٠٠ مساءً</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full h-12 bg-[#b9acd8] text-[#1f2f5c] font-bold text-sm hover:brightness-105 transition mt-2"
            >
              تأكيد موعد المعاينة
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

interface OrdersWishlistDrawerProps {
  open: boolean;
  orders: OrderRecord[];
  bookings: ViewingBooking[];
  wishlistIds: string[];
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

export const OrdersWishlistDrawer: React.FC<OrdersWishlistDrawerProps> = ({
  open,
  orders,
  bookings,
  wishlistIds,
  onClose,
  onToggleWishlist,
  onSelectProduct,
}) => {
  const [tab, setTab] = useState<'orders' | 'wishlist' | 'bookings'>('orders');

  if (!open) return null;

  const wishedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="طلباتي والمفضلة"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#152445] border-r border-white/15 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-ruqaa text-2xl text-white">حسابي وطلباتي</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-2 text-white/75 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 border-b border-white/10 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              tab === 'orders'
                ? 'border-[#b9acd8] text-[#b9acd8]'
                : 'border-transparent text-[#e8e7ee]/65 hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>الطلبات ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('wishlist')}
            className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              tab === 'wishlist'
                ? 'border-[#b9acd8] text-[#b9acd8]'
                : 'border-transparent text-[#e8e7ee]/65 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>المفضلة ({wishedProducts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('bookings')}
            className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
              tab === 'bookings'
                ? 'border-[#b9acd8] text-[#b9acd8]'
                : 'border-transparent text-[#e8e7ee]/65 hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>المعاينات ({bookings.length})</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {tab === 'orders' &&
            (orders.length === 0 ? (
              <p className="text-sm text-[#e8e7ee]/65 text-center py-12">
                لا توجد طلبات مسجلة بعد. عند إتمام أي طلب ستظهر الفاتورة وتفاصيل التتبع هنا.
              </p>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 bg-[#1b2d54] border border-white/10 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white tabular-nums">{ord.id}</span>
                    <span className="text-emerald-300">{ord.status}</span>
                  </div>
                  <p className="text-[#e8e7ee]/70">
                    {ord.createdAt} · {ord.paymentMethodLabel}
                  </p>
                  {ord.paymentReference && (
                    <p className="text-[#b9acd8] tabular-nums">المرجع: {ord.paymentReference}</p>
                  )}
                  <div className="pt-2 border-t border-white/10 flex justify-between text-sm font-bold text-white">
                    <span>{ord.items.length} منتج</span>
                    <span className="tabular-nums text-[#b9acd8]">
                      {formatEGP(ord.total)}
                    </span>
                  </div>
                </div>
              ))
            ))}

          {tab === 'wishlist' &&
            (wishedProducts.length === 0 ? (
              <p className="text-sm text-[#e8e7ee]/65 text-center py-12">
                لم تقم بحفظ أي قطعة في المفضلة حتى الآن.
              </p>
            ) : (
              wishedProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-3 bg-[#1b2d54] border border-white/10"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-cover bg-[#24396b]"
                  />
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProduct(p);
                        onClose();
                      }}
                      className="text-right text-sm font-bold text-white hover:text-[#b9acd8] line-clamp-1"
                    >
                      {p.name}
                    </button>
                    <p className="text-xs text-[#b9acd8] tabular-nums mt-0.5">
                      {formatEGP(p.priceEgp)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(p.id)}
                    aria-label="إزالة"
                    className="p-2 text-white/50 hover:text-rose-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            ))}

          {tab === 'bookings' &&
            (bookings.length === 0 ? (
              <p className="text-sm text-[#e8e7ee]/65 text-center py-12">
                لا توجد مواعيد معاينة محجوزة حالياً.
              </p>
            ) : (
              bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="p-4 bg-[#1b2d54] border border-white/10 space-y-1.5 text-xs"
                >
                  <div className="flex justify-between">
                    <span className="font-bold text-white tabular-nums">{bk.id}</span>
                    <span className="text-emerald-300">موعد مؤكد</span>
                  </div>
                  <p className="text-[#e8e7ee]/90">{bk.unitType}</p>
                  <p className="text-[#e8e7ee]/65">
                    {bk.date} · {bk.timeSlot}
                  </p>
                </div>
              ))
            ))}
        </div>
      </aside>
    </div>
  );
};
