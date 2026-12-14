import React, { useMemo, useState } from 'react';
import {
  EGYPT_GOVERNORATES,
  FREE_SHIPPING_THRESHOLD,
  PAYMENT_METHODS,
  PaymentMethodId,
  formatEGP,
} from '../data/products';
import { HydratedCartItem, OrderRecord } from '../types';
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  CreditCard,
  Smartphone,
  Landmark,
  Receipt,
  CalendarClock,
  Banknote,
} from 'lucide-react';

interface CheckoutModalProps {
  open: boolean;
  items: HydratedCartItem[];
  discountAmount: number;
  onClose: () => void;
  onOrderComplete: (order: OrderRecord) => void;
}

const INSTAPAY_IPA = 'haldenpeaks@instapay';
const WALLET_NUMBER = '0109-842-1190';

const PAYMENT_ICON: Record<PaymentMethodId, React.ReactNode> = {
  instapay: <Landmark className="w-4 h-4" />,
  vodafone_cash: <Smartphone className="w-4 h-4" />,
  card: <CreditCard className="w-4 h-4" />,
  fawry: <Receipt className="w-4 h-4" />,
  valu: <CalendarClock className="w-4 h-4" />,
  cod: <Banknote className="w-4 h-4" />,
};

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  items,
  discountAmount,
  onClose,
  onOrderComplete,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Egyptian Shipping Info
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState(EGYPT_GOVERNORATES[0].name);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Step 2: Local Payment Options
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('instapay');
  const [walletPhone, setWalletPhone] = useState('');
  const [instapayRef, setInstapayRef] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [valuMonths, setValuMonths] = useState<6 | 12 | 18 | 24>(12);
  const [copiedIpa, setCopiedIpa] = useState(false);

  // Step 3: Confirmed Receipt
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const govObj = useMemo(
    () =>
      EGYPT_GOVERNORATES.find((g) => g.name === governorate) ||
      EGYPT_GOVERNORATES[0],
    [governorate]
  );

  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : govObj.shippingFee;
  const activePayment =
    PAYMENT_METHODS.find((m) => m.id === paymentMethod) || PAYMENT_METHODS[0];
  const paymentFee = activePayment.fee;
  const grandTotal = Math.max(0, subtotal - discountAmount + shipping + paymentFee);

  const valuRate = valuMonths <= 12 ? 0 : valuMonths === 18 ? 0.08 : 0.14;
  const valuMonthly = Math.ceil((grandTotal * (1 + valuRate)) / valuMonths);

  if (!open) return null;

  const resetAndClose = () => {
    setStep(1);
    setConfirmedOrder(null);
    setFormError('');
    onClose();
  };

  const validateStep1 = () => {
    if (fullName.trim().length < 3) {
      setFormError('يرجى إدخال الاسم الكامل للمستلم.');
      return false;
    }
    const cleanPhone = phone.replace(/\s|-/g, '');
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح (مثال: 01012345678).');
      return false;
    }
    if (address.trim().length < 8) {
      setFormError('يرجى إدخال عنوان التوصيل التفصيلي (الشارع، المبنى، الدور).');
      return false;
    }
    setFormError('');
    return true;
  };

  const handleCopyIpa = async () => {
    try {
      await navigator.clipboard.writeText(INSTAPAY_IPA);
      setCopiedIpa(true);
      setTimeout(() => setCopiedIpa(false), 1800);
    } catch {
      setCopiedIpa(true);
    }
  };

  const formatCardNum = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const detectCardBrand = (raw: string) => {
    const d = raw.replace(/\D/g, '');
    if (d.startsWith('5078')) return 'ميزة (Meeza)';
    if (d.startsWith('4')) return 'Visa';
    if (/^5[1-5]/.test(d)) return 'Mastercard';
    return 'ميزة / فيزا / ماستركارد';
  };

  const handleConfirmOrder = () => {
    if (paymentMethod === 'vodafone_cash') {
      const wClean = walletPhone.replace(/\s|-/g, '');
      if (!/^01[0125]\d{8}$/.test(wClean)) {
        setFormError('يرجى إدخال رقم المحفظة المصرية الصحيح لتأكيد الطلب.');
        return;
      }
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16 || !cardName.trim() || cardExpiry.length < 4 || cardCvv.length < 3) {
        setFormError('يرجى استكمال بيانات البطاقة البنكية بشكل صحيح.');
        return;
      }
    }
    setFormError('');

    const orderNum = `HP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    let paymentRef: string | undefined;
    let status: OrderRecord['status'] = 'تم التأكيد';

    if (paymentMethod === 'fawry') {
      paymentRef = `924${Math.floor(1000000 + Math.random() * 8999999)}`;
      status = 'بانتظار تأكيد الدفع';
    } else if (paymentMethod === 'instapay') {
      paymentRef = instapayRef.trim() || `IP-${Math.floor(100000 + Math.random() * 899999)}`;
      status = 'قيد التجهيز';
    } else if (paymentMethod === 'vodafone_cash') {
      paymentRef = `WALLET-${walletPhone.replace(/\D/g, '').slice(-4)}`;
      status = 'قيد التجهيز';
    } else if (paymentMethod === 'card') {
      paymentRef = `•••• ${cardNumber.replace(/\D/g, '').slice(-4)}`;
      status = 'تم التأكيد';
    } else if (paymentMethod === 'valu') {
      paymentRef = `خطة ${valuMonths} شهر (${formatEGP(valuMonthly)}/شهر)`;
      status = 'تم التأكيد';
    } else {
      paymentRef = 'دفع عند الاستلام بعد المعاينة';
      status = 'قيد التجهيز';
    }

    const record: OrderRecord = {
      id: orderNum,
      createdAt: new Date().toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      customerName: fullName.trim(),
      phone: phone.trim(),
      governorate,
      address: notes.trim() ? `${address.trim()} — ${notes.trim()}` : address.trim(),
      paymentMethod,
      paymentMethodLabel: activePayment.title,
      paymentReference: paymentRef,
      installmentMonths: paymentMethod === 'valu' ? valuMonths : undefined,
      items: items.map((it) => ({
        productId: it.product.id,
        name: it.product.name,
        variantLabel: it.variant.label,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        image: it.product.image,
      })),
      subtotal,
      discount: discountAmount,
      shipping,
      paymentFee,
      total: grandTotal,
      eta: govObj.eta,
      status,
    };

    setConfirmedOrder(record);
    setStep(3);
    onOrderComplete(record);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="إتمام الطلب والدفع"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#152445] border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between sticky top-0 bg-[#152445]/95 backdrop-blur-md z-10">
          <div>
            <h2 className="font-ruqaa text-2xl md:text-3xl text-white">
              {step === 3 ? 'تم تسجيل طلبك بنجاح' : 'إتمام الطلب والدفع بالجنيه المصري'}
            </h2>
            {step !== 3 && (
              <div className="flex items-center gap-3 text-xs mt-1 text-[#e8e7ee]/70">
                <span className={step === 1 ? 'text-[#b9acd8] font-bold' : ''}>
                  ١. بيانات التوصيل داخل مصر
                </span>
                <span aria-hidden="true">/</span>
                <span className={step === 2 ? 'text-[#b9acd8] font-bold' : ''}>
                  ٢. وسيلة الدفع المحلية
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="إغلاق"
            className="p-2 text-white/75 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 3: RECEIPT */}
        {step === 3 && confirmedOrder ? (
          <div className="p-6 md:p-8 space-y-6">
            <div className="p-6 bg-[#1b2e57] border border-emerald-400/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-base font-bold text-white">
                    رقم الطلب: <span className="tabular-nums text-[#b9acd8]">{confirmedOrder.id}</span>
                  </p>
                  <p className="text-sm text-[#e8e7ee]/80 mt-0.5">
                    الحالة: {confirmedOrder.status} · التوصيل المتوقع خلال {confirmedOrder.eta}
                  </p>
                </div>
              </div>
              <div className="text-right sm:text-left">
                <span className="text-xs text-[#e8e7ee]/60 block">الإجمالي المدفوع / المستحق</span>
                <span className="text-xl font-bold text-[#b9acd8] tabular-nums">
                  {formatEGP(confirmedOrder.total)}
                </span>
              </div>
            </div>

            {confirmedOrder.paymentMethod === 'fawry' && confirmedOrder.paymentReference && (
              <div className="p-5 bg-[#1a2b50] border border-[#b9acd8]/40">
                <p className="text-xs text-[#b9acd8] mb-1">كود الدفع المرجعي عبر فوري (صالح ٤٨ ساعة)</p>
                <p className="text-2xl font-bold tracking-widest text-white tabular-nums">
                  {confirmedOrder.paymentReference}
                </p>
                <p className="text-xs text-[#e8e7ee]/70 mt-1.5">
                  توجّه لأقرب منفذ فوري أو تطبيق myFawry واختر &quot;فوري باي&quot; ثم أدخل الكود أعلاه.
                </p>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6 text-sm">
              <div className="p-5 bg-[#19294d] border border-white/10 space-y-2">
                <h3 className="font-bold text-white mb-3">بيانات المستلم والشحن</h3>
                <p className="text-[#e8e7ee]/85">{confirmedOrder.customerName}</p>
                <p className="text-[#e8e7ee]/75 tabular-nums">{confirmedOrder.phone}</p>
                <p className="text-[#e8e7ee]/75">
                  {confirmedOrder.governorate} — {confirmedOrder.address}
                </p>
              </div>

              <div className="p-5 bg-[#19294d] border border-white/10 space-y-2">
                <h3 className="font-bold text-white mb-3">تفاصيل الدفع</h3>
                <p className="text-[#e8e7ee]/85">{confirmedOrder.paymentMethodLabel}</p>
                {confirmedOrder.paymentReference && (
                  <p className="text-[#b9acd8] text-xs tabular-nums">
                    المرجع: {confirmedOrder.paymentReference}
                  </p>
                )}
                <p className="text-xs text-[#e8e7ee]/60">تاريخ الفاتورة: {confirmedOrder.createdAt}</p>
              </div>
            </div>

            <div className="border border-white/10 divide-y divide-white/10">
              {confirmedOrder.items.map((it, i) => (
                <div key={i} className="p-4 flex items-center justify-between gap-4 text-sm">
                  <div className="flex items-center gap-3">
                    <img
                      src={it.image}
                      alt={it.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 object-cover bg-[#24396b]"
                    />
                    <div>
                      <p className="font-semibold text-white">{it.name}</p>
                      <p className="text-xs text-[#e8e7ee]/65">
                        {it.variantLabel} × {it.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold tabular-nums">
                    {formatEGP(it.unitPrice * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-8 py-3 bg-[#b9acd8] text-[#1f2f5c] font-bold text-sm hover:brightness-105 transition"
              >
                العودة إلى متجر هالدين بيكس
              </button>
            </div>
          </div>
        ) : (
          /* STEPS 1 & 2 LAYOUT */
          <div className="grid lg:grid-cols-12">
            {/* Main Form Column */}
            <div className="lg:col-span-7 p-6 md:p-8 border-b lg:border-b-0 lg:border-l border-white/10">
              {formError && (
                <div className="mb-5 p-3.5 bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs">
                  {formError}
                </div>
              )}

              {step === 1 ? (
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-white mb-2">
                    عنوان التوصيل داخل جمهورية مصر العربية
                  </h3>

                  <div>
                    <label className="block text-xs text-[#e8e7ee]/75 mb-1.5">
                      الاسم الكامل للمستلم *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثال: أحمد محمود الشريف"
                      className="w-full h-11 px-3.5 bg-[#1c2f59] border border-white/15 text-sm text-white placeholder:text-[#e8e7ee]/35 focus:outline-none focus:border-[#b9acd8]"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#e8e7ee]/75 mb-1.5">
                        رقم الموبايل المصري *
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01012345678"
                        className="w-full h-11 px-3.5 bg-[#1c2f59] border border-white/15 text-sm text-white text-left placeholder:text-[#e8e7ee]/35 focus:outline-none focus:border-[#b9acd8] tabular-nums"
                      />
                    </div>

                    <div>
                      <label className="block text-xs text-[#e8e7ee]/75 mb-1.5">
                        المحافظة *
                      </label>
                      <select
                        value={governorate}
                        onChange={(e) => setGovernorate(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#1c2f59] border border-white/15 text-sm text-white focus:outline-none focus:border-[#b9acd8]"
                      >
                        {EGYPT_GOVERNORATES.map((g) => (
                          <option key={g.name} value={g.name}>
                            {g.name} ({subtotal >= FREE_SHIPPING_THRESHOLD ? 'شحن مجاني' : formatEGP(g.shippingFee)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#e8e7ee]/75 mb-1.5">
                      العنوان التفصيلي (الحي، الشارع، رقم العمارة والشقة) *
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="التجمع الخامس، الحي الثالث، فيلا ٤٢"
                      className="w-full h-11 px-3.5 bg-[#1c2f59] border border-white/15 text-sm text-white placeholder:text-[#e8e7ee]/35 focus:outline-none focus:border-[#b9acd8]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#e8e7ee]/75 mb-1.5">
                      ملاحظات إضافية لمندوب التوصيل (اختياري)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="مثال: الاتصال قبل الوصول بنصف ساعة"
                      className="w-full h-11 px-3.5 bg-[#1c2f59] border border-white/15 text-sm text-white placeholder:text-[#e8e7ee]/35 focus:outline-none focus:border-[#b9acd8]"
                    />
                  </div>

                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (validateStep1()) setStep(2);
                      }}
                      className="w-full h-12 bg-[#b9acd8] text-[#1f2f5c] font-bold text-sm hover:brightness-105 transition"
                    >
                      المتابعة لاختيار وسيلة الدفع
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">
                      اختر وسيلة الدفع المناسبة لك
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setFormError('');
                        setStep(1);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-[#b9acd8] hover:underline"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      <span>تعديل العنوان</span>
                    </button>
                  </div>

                  {/* 6 Local Payment Method Cards */}
                  <div className="space-y-2.5">
                    {PAYMENT_METHODS.map((pm) => {
                      const selected = paymentMethod === pm.id;
                      return (
                        <div
                          key={pm.id}
                          className={`border transition-colors ${
                            selected
                              ? 'border-[#b9acd8] bg-[#1e325e]'
                              : 'border-white/12 bg-[#192a4f]/70 hover:border-white/30'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentMethod(pm.id);
                              setFormError('');
                            }}
                            className="w-full p-4 text-right flex items-start justify-between gap-3"
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={`mt-0.5 w-8 h-8 flex items-center justify-center shrink-0 ${
                                  selected
                                    ? 'bg-[#b9acd8] text-[#1f2f5c]'
                                    : 'bg-white/10 text-[#b9acd8]'
                                }`}
                              >
                                {PAYMENT_ICON[pm.id]}
                              </span>
                              <div>
                                <p className="text-sm font-bold text-white">{pm.title}</p>
                                <p className="text-xs text-[#e8e7ee]/65 mt-0.5">
                                  {pm.subtitle}
                                </p>
                              </div>
                            </div>
                            <span className="text-[11px] text-[#b9acd8] shrink-0">
                              {pm.badge}
                            </span>
                          </button>

                          {/* Dynamic Sub-panel per Payment Method */}
                          {selected && (
                            <div className="px-4 pb-4 pt-1 border-t border-white/10 text-xs space-y-3">
                              {pm.id === 'instapay' && (
                                <>
                                  <div className="flex items-center justify-between gap-2 p-3 bg-[#142343] border border-white/10">
                                    <div>
                                      <span className="text-[#e8e7ee]/60 block">
                                        عنوان الدفع اللحظي (IPA)
                                      </span>
                                      <strong dir="ltr" className="text-sm text-white font-mono">
                                        {INSTAPAY_IPA}
                                      </strong>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={handleCopyIpa}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#b9acd8]/20 border border-[#b9acd8]/50 text-[#b9acd8] hover:bg-[#b9acd8]/30"
                                    >
                                      {copiedIpa ? (
                                        <>
                                          <Check className="w-3.5 h-3.5" />
                                          <span>تم النسخ</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-3.5 h-3.5" />
                                          <span>نسخ العنوان</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <input
                                    type="text"
                                    value={instapayRef}
                                    onChange={(e) => setInstapayRef(e.target.value)}
                                    placeholder="رقم مرجع عملية التحويل (اختياري للتأكيد الأسرع)"
                                    className="w-full h-10 px-3 bg-[#142343] border border-white/15 text-white placeholder:text-[#e8e7ee]/35 focus:outline-none focus:border-[#b9acd8]"
                                  />
                                </>
                              )}

                              {pm.id === 'vodafone_cash' && (
                                <>
                                  <p className="text-[#e8e7ee]/80">
                                    حوّل قيمة الطلب ({formatEGP(grandTotal)}) إلى محفظة المتجر{' '}
                                    <strong dir="ltr" className="text-[#b9acd8] tabular-nums">
                                      {WALLET_NUMBER}
                                    </strong>{' '}
                                    أو أدخل رقم محفظتك لإرسال طلب سحب فوري:
                                  </p>
                                  <input
                                    type="tel"
                                    dir="ltr"
                                    value={walletPhone}
                                    onChange={(e) => setWalletPhone(e.target.value)}
                                    placeholder="010XXXXXXXX"
                                    className="w-full h-10 px-3 bg-[#142343] border border-white/15 text-white text-left placeholder:text-[#e8e7ee]/35 focus:outline-none focus:border-[#b9acd8] tabular-nums"
                                  />
                                </>
                              )}

                              {pm.id === 'card' && (
                                <div className="space-y-2.5">
                                  <div className="flex justify-between text-[#e8e7ee]/70">
                                    <span>الشبكة المكتشفة:</span>
                                    <strong className="text-[#b9acd8]">
                                      {detectCardBrand(cardNumber)}
                                    </strong>
                                  </div>
                                  <input
                                    type="text"
                                    dir="ltr"
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(formatCardNum(e.target.value))}
                                    placeholder="5078 0000 0000 0000"
                                    className="w-full h-10 px-3 bg-[#142343] border border-white/15 text-white text-left placeholder:text-[#e8e7ee]/35 focus:outline-none focus:border-[#b9acd8] tabular-nums"
                                  />
                                  <input
                                    type="text"
                                    value={cardName}
                                    onChange={(e) => setCardName(e.target.value)}
                                    placeholder="الاسم كما هو مدوّن على البطاقة"
                                    className="w-full h-10 px-3 bg-[#142343] border border-white/15 text-white placeholder:text-[#e8e7ee]/35 focus:outline-none focus:border-[#b9acd8]"
                                  />
                                  <div className="grid grid-cols-2 gap-2.5">
                                    <input
                                      type="text"
                                      dir="ltr"
                                      maxLength={5}
                                      value={cardExpiry}
                                      onChange={(e) => setCardExpiry(e.target.value)}
                                      placeholder="MM/YY"
                                      className="h-10 px-3 bg-[#142343] border border-white/15 text-white text-left placeholder:text-[#e8e7ee]/35 focus:outline-none focus:border-[#b9acd8] tabular-nums"
                                    />
                                    <input
                                      type="password"
                                      dir="ltr"
                                      maxLength={4}
                                      value={cardCvv}
                                      onChange={(e) => setCardCvv(e.target.value)}
                                      placeholder="CVV"
                                      className="h-10 px-3 bg-[#142343] border border-white/15 text-white text-left placeholder:text-[#e8e7ee]/35 focus:outline-none focus:border-[#b9acd8] tabular-nums"
                                    />
                                  </div>
                                </div>
                              )}

                              {pm.id === 'fawry' && (
                                <p className="text-[#e8e7ee]/80 leading-relaxed">
                                  بمجرد الضغط على &quot;تأكيد الطلب&quot; سيتم إصدار رقم مرجعي فوري صالح
                                  لمدة ٤٨ ساعة للسداد في أي منفذ فوري أو عبر تطبيق myFawry بالجنيه المصري.
                                </p>
                              )}

                              {pm.id === 'valu' && (
                                <div className="space-y-3">
                                  <p className="text-[#e8e7ee]/80">اختر مدة التقسيط المناسبة:</p>
                                  <div className="grid grid-cols-4 gap-2">
                                    {([6, 12, 18, 24] as const).map((m) => (
                                      <button
                                        key={m}
                                        type="button"
                                        onClick={() => setValuMonths(m)}
                                        className={`py-2 border text-center transition ${
                                          valuMonths === m
                                            ? 'bg-[#b9acd8] text-[#1f2f5c] border-[#b9acd8] font-bold'
                                            : 'border-white/15 text-white hover:border-white/40'
                                        }`}
                                      >
                                        {m} شهر
                                      </button>
                                    ))}
                                  </div>
                                  <div className="p-3 bg-[#142343] flex items-center justify-between">
                                    <span className="text-[#e8e7ee]/75">
                                      القسط الشهري ({valuMonths <= 12 ? '٠٪ فائدة' : 'مصاريف إدارية ميسرة'})
                                    </span>
                                    <strong className="text-sm text-[#b9acd8] tabular-nums">
                                      {formatEGP(valuMonthly)} / شهرياً
                                    </strong>
                                  </div>
                                </div>
                              )}

                              {pm.id === 'cod' && (
                                <p className="text-[#e8e7ee]/80 leading-relaxed">
                                  ادفع الإجمالي ({formatEGP(grandTotal)}) نقداً أو عبر ماكينة ميزة مع
                                  مندوب الشحن بعد معاينة المقتنيات والتأكد من سلامتها.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmOrder}
                    className="w-full h-12 bg-[#b9acd8] text-[#1f2f5c] font-bold text-sm hover:brightness-105 transition mt-2"
                  >
                    تأكيد الطلب وإصدار الفاتورة · {formatEGP(grandTotal)}
                  </button>
                </div>
              )}
            </div>

            {/* Order Summary Column */}
            <div className="lg:col-span-5 p-6 md:p-8 bg-[#12203f] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white mb-4 pb-3 border-b border-white/10">
                  ملخص الطلب ({items.reduce((s, i) => s + i.quantity, 0)} قطعة)
                </h3>
                <div className="space-y-3 max-h-60 overflow-y-auto pl-1 mb-5">
                  {items.map((it) => (
                    <div
                      key={`${it.product.id}-${it.variant.id}`}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={it.product.image}
                          alt={it.product.name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 object-cover bg-[#24396b] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-white font-semibold truncate">{it.product.name}</p>
                          <p className="text-[#e8e7ee]/60">
                            {it.variant.label} × {it.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="text-white font-semibold tabular-nums shrink-0">
                        {formatEGP(it.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-4 border-t border-white/10 text-xs">
                  <div className="flex justify-between text-[#e8e7ee]/75">
                    <span>المجموع الفرعي</span>
                    <span className="tabular-nums">{formatEGP(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-300">
                      <span>الخصم</span>
                      <span className="tabular-nums">-{formatEGP(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#e8e7ee]/75">
                    <span>الشحن إلى {governorate}</span>
                    <span className="tabular-nums">
                      {shipping === 0 ? 'مجاني' : formatEGP(shipping)}
                    </span>
                  </div>
                  {paymentFee > 0 && (
                    <div className="flex justify-between text-[#e8e7ee]/75">
                      <span>رسوم الدفع عند الاستلام</span>
                      <span className="tabular-nums">{formatEGP(paymentFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-3 border-t border-white/10 text-base font-bold text-white">
                    <span>الإجمالي النهائي</span>
                    <span className="text-[#b9acd8] tabular-nums">{formatEGP(grandTotal)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-start gap-2.5 text-xs text-[#e8e7ee]/65">
                <ShieldCheck className="w-4 h-4 text-[#b9acd8] shrink-0 mt-0.5" />
                <span>
                  جميع المعاملات مشفّرة بالكامل وتصدر بفاتورة ضريبية إلكترونية بالجنيه المصري مع
                  ضمان الاستبدال خلال ١٤ يوماً.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
