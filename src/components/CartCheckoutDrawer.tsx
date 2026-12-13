import { useMemo, useState } from 'react';
import {
  CAIRO_GIZA_ZONES,
  EGYPT_PAYMENT_METHODS,
  FREE_DELIVERY_THRESHOLD_EGP,
  STANDARD_DELIVERY_FEE_EGP,
  WALLET_PROVIDERS,
  formatEgp,
} from '../data/menuData';
import type {
  CartItem,
  OrderRecord,
  PaymentMethodId,
  WalletProviderId,
} from '../types';
import {
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Minus,
  Plus,
  Receipt,
  Smartphone,
  Trash2,
  X,
  Zap,
} from 'lucide-react';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
  orders: OrderRecord[];
  onPlaceOrder: (order: OrderRecord) => void;
  onGoToShop: () => void;
}

type DrawerStep = 'bag' | 'checkout' | 'receipt' | 'history';

export default function CartCheckoutDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  orders,
  onPlaceOrder,
  onGoToShop,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  // Customer & Delivery Form State
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [zone, setZone] = useState(CAIRO_GIZA_ZONES[0].label);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [instapayRef, setInstapayRef] = useState('');
  const [walletProvider, setWalletProvider] =
    useState<WalletProviderId>('vodafone');
  const [walletNumber, setWalletNumber] = useState('');
  const [codNeedsPos, setCodNeedsPos] = useState(false);
  const [fawryCode] = useState(
    () => `92${Math.floor(10000000 + Math.random() * 89999999)}`
  );
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0),
    [items]
  );

  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const deliveryFee =
    items.length === 0 || afterDiscount >= FREE_DELIVERY_THRESHOLD_EGP
      ? 0
      : STANDARD_DELIVERY_FEE_EGP;
  const total = afterDiscount + deliveryFee;

  const remainingForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD_EGP - afterDiscount
  );

  if (!isOpen) return null;

  const handleCopy = (value: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedText(value);
    window.setTimeout(() => setCopiedText(null), 1600);
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'SEOUL10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('كود الخصم غير صالح — جرّب SEOUL10 لخصم ١٠٪');
    }
  };

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  };

  const detectCardNetwork = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('5078') || digits.startsWith('50')) return 'ميزة (Meeza)';
    if (digits.startsWith('4')) return 'Visa';
    if (digits.startsWith('5')) return 'Mastercard';
    return 'Visa / Mastercard / Meeza';
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanPhone = phone.replace(/\s+/g, '');
    if (customerName.trim().length < 2) {
      setFormError('يرجى إدخال الاسم الكامل للمستلم.');
      return;
    }
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح مكوّن من ١١ رقماً (مثال: 01012345678).');
      return;
    }
    if (address.trim().length < 6) {
      setFormError('يرجى إدخال عنوان التوصيل بالتفصيل (الشارع، رقم العمارة، الدور).');
      return;
    }

    let paymentDetailAr = '';
    const selectedMethodObj = EGYPT_PAYMENT_METHODS.find(
      (m) => m.id === paymentMethod
    )!;

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16) {
        setFormError('يرجى إدخال رقم البطاقة المكوّن من ١٦ رقماً.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setFormError('يرجى إدخال تاريخ انتهاء البطاقة بصيغة MM/YY.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setFormError('يرجى إدخال رمز الأمان CVV المكوّن من ٣ أرقام.');
        return;
      }
      paymentDetailAr = `${detectCardNetwork(cardNumber)} تنتهي بـ ${digits.slice(-4)}`;
    } else if (paymentMethod === 'instapay') {
      paymentDetailAr = instapayRef.trim()
        ? `تحويل إنستا باي — مرجع ${instapayRef.trim()}`
        : 'تحويل إنستا باي إلى seoulstreet@instapay';
    } else if (paymentMethod === 'wallet') {
      const cleanWallet = walletNumber.replace(/\s+/g, '');
      if (!/^01[0125]\d{8}$/.test(cleanWallet)) {
        setFormError('يرجى إدخال رقم محفظة إلكترونية مصري صحيح (١١ رقماً).');
        return;
      }
      const provName =
        WALLET_PROVIDERS.find((p) => p.id === walletProvider)?.nameAr ?? 'محفظة';
      paymentDetailAr = `${provName} — ${cleanWallet}`;
    } else if (paymentMethod === 'fawry') {
      paymentDetailAr = `كود فوري المرجعي: ${fawryCode}`;
    } else {
      paymentDetailAr = codNeedsPos
        ? 'الدفع بالبطاقة (ماكينة POS) عند الاستلام'
        : 'الدفع نقداً بالجنيه المصري عند الاستلام';
    }

    const zoneInfo =
      CAIRO_GIZA_ZONES.find((z) => z.label === zone) ?? CAIRO_GIZA_ZONES[0];

    const newOrder: OrderRecord = {
      orderNumber: `SS-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
        day: 'numeric',
        month: 'short',
      }),
      customerName: customerName.trim(),
      phone: cleanPhone,
      zone,
      address: notes.trim()
        ? `${address.trim()} (${notes.trim()})`
        : address.trim(),
      paymentMethod,
      paymentLabelAr: selectedMethodObj.titleAr,
      paymentDetailAr,
      items: [...items],
      subtotalEgp: subtotal,
      discountEgp: discount,
      deliveryEgp: deliveryFee,
      totalEgp: total,
      estimatedMinutes: zoneInfo.eta,
    };

    onPlaceOrder(newOrder);
    onClearCart();
    setLatestOrder(newOrder);
    setStep('receipt');
  };

  const renderPaymentIcon = (id: PaymentMethodId) => {
    switch (id) {
      case 'card':
        return <CreditCard className="w-4 h-4 text-[#b9803a]" />;
      case 'instapay':
        return <Zap className="w-4 h-4 text-[#b9803a]" />;
      case 'wallet':
        return <Smartphone className="w-4 h-4 text-[#b9803a]" />;
      case 'fawry':
        return <Receipt className="w-4 h-4 text-[#b9803a]" />;
      case 'cod':
        return <Banknote className="w-4 h-4 text-[#b9803a]" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="سلة الطلبات وإتمام الشراء"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-[520px] h-full bg-[#110f0e] border-r border-[#efe3cf]/15 flex flex-col text-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#efe3cf]/15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h2 className="font-ruqaa text-3xl text-[#efe3cf]">
              {step === 'bag' && 'سلة الطلبات'}
              {step === 'checkout' && 'إتمام الطلب والدفع'}
              {step === 'receipt' && 'تم تأكيد طلبك'}
              {step === 'history' && 'طلباتي السابقة'}
            </h2>
            {orders.length > 0 && step !== 'history' && (
              <button
                type="button"
                onClick={() => setStep('history')}
                className="text-xs text-[#b9803a] hover:underline whitespace-nowrap"
              >
                الطلبات السابقة ({orders.length})
              </button>
            )}
            {step === 'history' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="text-xs text-[#b9803a] hover:underline whitespace-nowrap"
              >
                العودة للسلة
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق سلة الطلبات"
            className="w-9 h-9 rounded-lg border border-[#efe3cf]/20 text-[#efe3cf] flex items-center justify-center hover:bg-[#1c1918]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Bag Contents */}
        {step === 'bag' && (
          <>
            <div className="flex-1 overflow-y-auto ss-custom-scroll p-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <p className="font-ruqaa text-3xl text-[#efe3cf] mb-2">
                    سلتك فارغة حالياً
                  </p>
                  <p className="text-sm text-[#958a80] max-w-xs leading-relaxed mb-6">
                    أضف طبقك المفضل من القائمة التفاعلية أو استكشف المزيد من المأكولات الكورية في المتجر.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToShop();
                    }}
                    className="px-6 py-3 rounded-xl bg-[#efe3cf] text-[#16120f] font-ruqaa text-xl font-bold hover:bg-[#f6ecdc]"
                  >
                    تصفح المتجر الكامل
                  </button>
                </div>
              ) : (
                <>
                  {/* Free Delivery Progress */}
                  <div className="mb-6 p-4 rounded-xl bg-[#181514] border border-[#efe3cf]/10">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-[#efe3cf]">
                        {remainingForFreeDelivery === 0
                          ? 'مبروك! حصلت على توصيل مجاني داخل القاهرة والجيزة'
                          : `أضف بقيمة ${formatEgp(remainingForFreeDelivery)} للحصول على توصيل مجاني`}
                      </span>
                      <span className="text-[#b9803a] tabular-nums">
                        {Math.min(
                          100,
                          Math.round(
                            (afterDiscount / FREE_DELIVERY_THRESHOLD_EGP) * 100
                          )
                        )}
                        %
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#2a2523] overflow-hidden">
                      <div
                        className="h-full bg-[#b9803a] transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            (afterDiscount / FREE_DELIVERY_THRESHOLD_EGP) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Line Items */}
                  <ul className="space-y-4">
                    {items.map((item) => (
                      <li
                        key={item.cartKey}
                        className="flex gap-4 pb-4 border-b border-[#efe3cf]/10"
                      >
                        <img
                          src={item.image}
                          alt={item.nameAr}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 rounded-xl object-cover bg-[#0c0b0b] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-ruqaa text-xl text-[#efe3cf] leading-snug">
                              {item.nameAr}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.cartKey)}
                              aria-label={`حذف ${item.nameAr}`}
                              className="text-[#958a80] hover:text-[#efe3cf] p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {(item.selectedSauce ||
                            item.selectedSpice ||
                            item.selectedAddons.length > 0) && (
                            <p className="text-xs text-[#958a80] mt-1 leading-relaxed">
                              {[
                                item.selectedSauce,
                                item.selectedSpice,
                                ...item.selectedAddons.map((a) => `+ ${a.nameAr}`),
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center border border-[#efe3cf]/25 rounded-lg h-8 px-2 gap-3">
                              <button
                                type="button"
                                aria-label="تقليل الكمية"
                                onClick={() => onUpdateQty(item.cartKey, -1)}
                                className="text-[#efe3cf] hover:opacity-70"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="tabular-nums text-sm font-medium text-[#efe3cf]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="زيادة الكمية"
                                onClick={() => onUpdateQty(item.cartKey, 1)}
                                className="text-[#efe3cf] hover:opacity-70"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="tabular-nums font-medium text-sm text-[#efe3cf]">
                              {formatEgp(item.unitPriceEgp * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo Code */}
                  <div className="mt-6">
                    <label
                      htmlFor="promo-code"
                      className="block text-xs text-[#958a80] mb-2"
                    >
                      هل لديك كود خصم؟ (جرّب <span className="text-[#efe3cf]">SEOUL10</span> لخصم ١٠٪)
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="promo-code"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="أدخل كود الخصم"
                        className="flex-1 bg-[#181514] border border-[#efe3cf]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#efe3cf] placeholder:text-[#958a80]"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="px-4 py-2.5 rounded-xl border border-[#efe3cf]/30 text-sm text-[#efe3cf] hover:bg-[#1c1918] whitespace-nowrap"
                      >
                        تطبيق
                      </button>
                    </div>
                    {promoApplied && (
                      <p className="text-xs text-[#b9803a] mt-1.5">
                        تم تفعيل خصم ١٠٪ بنجاح.
                      </p>
                    )}
                    {promoError && (
                      <p className="text-xs text-red-400 mt-1.5">{promoError}</p>
                    )}
                  </div>
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#efe3cf]/15 bg-[#141211]">
                <div className="space-y-2 text-sm mb-5 tabular-nums">
                  <div className="flex justify-between text-[#958a80]">
                    <span>المجموع الفرعي</span>
                    <span>{formatEgp(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#b9803a]">
                      <span>الخصم (SEOUL10)</span>
                      <span>-{formatEgp(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#958a80]">
                    <span>التوصيل</span>
                    <span>
                      {deliveryFee === 0 ? 'مجاني' : formatEgp(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#efe3cf] font-bold text-base pt-2 border-t border-[#efe3cf]/15">
                    <span>الإجمالي بالجنيه المصري</span>
                    <span className="font-ruqaa text-2xl">{formatEgp(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full h-13 rounded-xl bg-[#efe3cf] text-[#16120f] font-ruqaa text-2xl font-bold hover:bg-[#f6ecdc] active:scale-[0.99] transition-all"
                >
                  المتابعة للدفع
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Delivery & Egyptian Payment Checkout */}
        {step === 'checkout' && (
          <form
            onSubmit={handleSubmitOrder}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto ss-custom-scroll p-6 space-y-6">
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="text-xs text-[#958a80] hover:text-[#efe3cf]"
              >
                → العودة لتعديل السلة
              </button>

              {/* Delivery Details */}
              <div className="space-y-3.5">
                <h3 className="font-ruqaa text-2xl text-[#efe3cf]">
                  ١. بيانات التوصيل
                </h3>

                <div>
                  <label className="block text-xs text-[#958a80] mb-1.5">
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثال: أحمد محمود"
                    className="w-full bg-[#181514] border border-[#efe3cf]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#efe3cf] placeholder:text-[#958a80]/60"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#958a80] mb-1.5">
                      رقم الموبايل المصري
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="w-full bg-[#181514] border border-[#efe3cf]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#efe3cf] text-left placeholder:text-[#958a80]/60 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#958a80] mb-1.5">
                      المنطقة (القاهرة والجيزة)
                    </label>
                    <select
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                      className="w-full bg-[#181514] border border-[#efe3cf]/20 rounded-xl px-3 py-2.5 text-sm text-[#efe3cf]"
                    >
                      {CAIRO_GIZA_ZONES.map((z) => (
                        <option key={z.label} value={z.label}>
                          {z.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#958a80] mb-1.5">
                    العنوان بالتفصيل
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="اسم الشارع، رقم العمارة، الدور والشقة"
                    className="w-full bg-[#181514] border border-[#efe3cf]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#efe3cf] placeholder:text-[#958a80]/60"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#958a80] mb-1.5">
                    ملاحظات إضافية للمطبخ أو المندوب (اختياري)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مثال: بدون بصل أخضر، الاتصال عند الوصول"
                    className="w-full bg-[#181514] border border-[#efe3cf]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#efe3cf] placeholder:text-[#958a80]/60"
                  />
                </div>
              </div>

              {/* Egyptian Local Payment Methods */}
              <div className="space-y-3">
                <h3 className="font-ruqaa text-2xl text-[#efe3cf]">
                  ٢. اختر وسيلة الدفع (بالجنيه المصري)
                </h3>

                <div className="space-y-2.5" role="radiogroup" aria-label="وسيلة الدفع">
                  {EGYPT_PAYMENT_METHODS.map((method) => {
                    const active = paymentMethod === method.id;
                    return (
                      <div
                        key={method.id}
                        className={`rounded-xl border transition-colors ${
                          active
                            ? 'bg-[#1a1614] border-[#b9803a]'
                            : 'bg-[#141211] border-[#efe3cf]/15 hover:border-[#efe3cf]/30'
                        }`}
                      >
                        <button
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setPaymentMethod(method.id)}
                          className="w-full p-3.5 flex items-start justify-between gap-3 text-right"
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-1 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                active
                                  ? 'border-[#b9803a] bg-[#b9803a]'
                                  : 'border-[#efe3cf]/40'
                              }`}
                            >
                              {active && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#16120f]" />
                              )}
                            </span>
                            <div>
                              <div className="flex items-center gap-2 text-sm font-medium text-[#efe3cf]">
                                {renderPaymentIcon(method.id)}
                                <span>{method.titleAr}</span>
                              </div>
                              <p className="text-xs text-[#958a80] mt-0.5">
                                {method.subtitleAr}
                              </p>
                            </div>
                          </div>
                          <span className="text-[11px] text-[#b9803a] whitespace-nowrap shrink-0">
                            {method.badgeText}
                          </span>
                        </button>

                        {/* Tailored Sub-Form per Payment Method */}
                        {active && paymentMethod === 'card' && (
                          <div className="px-4 pb-4 pt-1 border-t border-[#efe3cf]/10 space-y-3">
                            <div className="flex items-center justify-between text-xs text-[#958a80] pt-2">
                              <span>الشبكة المدعومة</span>
                              <span className="text-[#efe3cf]">
                                {detectCardNetwork(cardNumber)}
                              </span>
                            </div>
                            <input
                              type="text"
                              dir="ltr"
                              inputMode="numeric"
                              value={cardNumber}
                              onChange={(e) =>
                                setCardNumber(formatCardInput(e.target.value))
                              }
                              placeholder="0000 0000 0000 0000"
                              className="w-full bg-[#0c0b0b] border border-[#efe3cf]/20 rounded-lg px-3 py-2 text-sm text-[#efe3cf] text-left tabular-nums"
                            />
                            <input
                              type="text"
                              value={cardHolder}
                              onChange={(e) => setCardHolder(e.target.value)}
                              placeholder="الاسم المدون على البطاقة"
                              className="w-full bg-[#0c0b0b] border border-[#efe3cf]/20 rounded-lg px-3 py-2 text-sm text-[#efe3cf]"
                            />
                            <div className="grid grid-cols-2 gap-2.5">
                              <input
                                type="text"
                                dir="ltr"
                                inputMode="numeric"
                                value={cardExpiry}
                                onChange={(e) =>
                                  setCardExpiry(formatExpiryInput(e.target.value))
                                }
                                placeholder="MM/YY"
                                className="bg-[#0c0b0b] border border-[#efe3cf]/20 rounded-lg px-3 py-2 text-sm text-[#efe3cf] text-left tabular-nums"
                              />
                              <input
                                type="password"
                                dir="ltr"
                                inputMode="numeric"
                                maxLength={4}
                                value={cardCvv}
                                onChange={(e) =>
                                  setCardCvv(e.target.value.replace(/\D/g, ''))
                                }
                                placeholder="CVV"
                                className="bg-[#0c0b0b] border border-[#efe3cf]/20 rounded-lg px-3 py-2 text-sm text-[#efe3cf] text-left tabular-nums"
                              />
                            </div>
                          </div>
                        )}

                        {active && paymentMethod === 'instapay' && (
                          <div className="px-4 pb-4 pt-3 border-t border-[#efe3cf]/10 space-y-3">
                            <div className="p-3 rounded-lg bg-[#0c0b0b] border border-[#efe3cf]/15 flex items-center justify-between gap-2">
                              <div>
                                <div className="text-[11px] text-[#958a80]">
                                  عنوان الدفع اللحظي (IPA)
                                </div>
                                <div
                                  dir="ltr"
                                  className="text-sm font-medium text-[#efe3cf] text-left"
                                >
                                  seoulstreet@instapay
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCopy('seoulstreet@instapay')}
                                className="px-2.5 py-1.5 rounded-lg border border-[#efe3cf]/25 text-xs text-[#efe3cf] inline-flex items-center gap-1 hover:bg-[#1c1918]"
                              >
                                {copiedText === 'seoulstreet@instapay' ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-[#b9803a]" />
                                    <span>تم النسخ</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>نسخ</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <input
                              type="text"
                              value={instapayRef}
                              onChange={(e) => setInstapayRef(e.target.value)}
                              placeholder="رقم مرجع التحويل (اختياري للتأكيد الأسرع)"
                              className="w-full bg-[#0c0b0b] border border-[#efe3cf]/20 rounded-lg px-3 py-2 text-sm text-[#efe3cf]"
                            />
                          </div>
                        )}

                        {active && paymentMethod === 'wallet' && (
                          <div className="px-4 pb-4 pt-3 border-t border-[#efe3cf]/10 space-y-3">
                            <div className="grid grid-cols-2 gap-2">
                              {WALLET_PROVIDERS.map((prov) => (
                                <button
                                  key={prov.id}
                                  type="button"
                                  onClick={() => setWalletProvider(prov.id)}
                                  className={`py-2 px-3 rounded-lg text-xs border transition-colors ${
                                    walletProvider === prov.id
                                      ? 'bg-[#8a6a3c] border-[#b9803a] text-[#f6ecdc]'
                                      : 'bg-[#0c0b0b] border-[#efe3cf]/20 text-[#efe3cf]/80'
                                  }`}
                                >
                                  {prov.nameAr}
                                </button>
                              ))}
                            </div>
                            <input
                              type="tel"
                              dir="ltr"
                              value={walletNumber}
                              onChange={(e) => setWalletNumber(e.target.value)}
                              placeholder="010 / 011 / 012 / 015 رقم المحفظة"
                              className="w-full bg-[#0c0b0b] border border-[#efe3cf]/20 rounded-lg px-3 py-2 text-sm text-[#efe3cf] text-left tabular-nums"
                            />
                          </div>
                        )}

                        {active && paymentMethod === 'fawry' && (
                          <div className="px-4 pb-4 pt-3 border-t border-[#efe3cf]/10">
                            <div className="p-3 rounded-lg bg-[#0c0b0b] border border-[#efe3cf]/15 flex items-center justify-between gap-2">
                              <div>
                                <div className="text-[11px] text-[#958a80]">
                                  كود فوري باي المرجعي
                                </div>
                                <div
                                  dir="ltr"
                                  className="text-base font-bold text-[#b9803a] tabular-nums text-left"
                                >
                                  {fawryCode}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCopy(fawryCode)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#efe3cf]/25 text-xs text-[#efe3cf] inline-flex items-center gap-1 hover:bg-[#1c1918]"
                              >
                                {copiedText === fawryCode ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-[#b9803a]" />
                                    <span>تم النسخ</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>نسخ الكود</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <p className="text-[11px] text-[#958a80] mt-2 leading-relaxed">
                              سدد المبلغ بقيمة {formatEgp(total)} عبر تطبيق myFawry أو أقرب منفذ فوري باستخدام هذا الكود.
                            </p>
                          </div>
                        )}

                        {active && paymentMethod === 'cod' && (
                          <div className="px-4 pb-4 pt-3 border-t border-[#efe3cf]/10">
                            <label className="flex items-center gap-2.5 text-xs text-[#efe3cf]/90 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={codNeedsPos}
                                onChange={(e) => setCodNeedsPos(e.target.checked)}
                                className="accent-[#b9803a] w-4 h-4"
                              />
                              <span>
                                أرغب في إرسال ماكينة دفع بالبطاقة (POS) مع مندوب التوصيل
                              </span>
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-200"
                >
                  {formError}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-[#efe3cf]/15 bg-[#141211]">
              <div className="flex items-center justify-between mb-4 tabular-nums">
                <span className="text-sm text-[#958a80]">المبلغ المطلوب سداده</span>
                <span className="font-ruqaa text-2xl text-[#efe3cf]">
                  {formatEgp(total)}
                </span>
              </div>
              <button
                type="submit"
                className="w-full h-13 rounded-xl bg-[#efe3cf] text-[#16120f] font-ruqaa text-2xl font-bold hover:bg-[#f6ecdc] active:scale-[0.99] transition-all"
              >
                تأكيد الطلب الآن
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Receipt & Confirmation */}
        {step === 'receipt' && latestOrder && (
          <div className="flex-1 overflow-y-auto ss-custom-scroll p-6">
            <div className="p-6 rounded-2xl bg-[#181514] border border-[#b9803a]/40 text-center mb-6">
              <CheckCircle2 className="w-11 h-11 text-[#b9803a] mx-auto mb-3" />
              <h3 className="font-ruqaa text-3xl text-[#efe3cf]">
                شكراً لطلبك من شارع سيول
              </h3>
              <p className="text-sm text-[#958a80] mt-2">
                رقم الطلب{' '}
                <span dir="ltr" className="text-[#efe3cf] font-bold tabular-nums">
                  #{latestOrder.orderNumber}
                </span>{' '}
                · جاري التحضير في مطبخنا الآن
              </p>
              <p className="text-xs text-[#b9803a] mt-2">
                الوقت المتوقع للوصول: {latestOrder.estimatedMinutes}
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div className="p-4 rounded-xl bg-[#141211] border border-[#efe3cf]/12 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#958a80]">المستلم</span>
                  <span className="text-[#efe3cf]">{latestOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#958a80]">رقم التواصل</span>
                  <span dir="ltr" className="text-[#efe3cf] tabular-nums">
                    {latestOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#958a80] shrink-0">العنوان</span>
                  <span className="text-[#efe3cf] text-left">
                    {latestOrder.zone} — {latestOrder.address}
                  </span>
                </div>
                <div className="flex justify-between gap-4 pt-2 border-t border-[#efe3cf]/10">
                  <span className="text-[#958a80] shrink-0">وسيلة الدفع</span>
                  <span className="text-[#b9803a] text-left">
                    {latestOrder.paymentDetailAr}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#141211] border border-[#efe3cf]/12 space-y-2.5 tabular-nums">
                <div className="text-xs text-[#958a80] mb-1">تفاصيل الفاتورة</div>
                {latestOrder.items.map((it) => (
                  <div
                    key={it.cartKey}
                    className="flex justify-between text-xs text-[#efe3cf]/90"
                  >
                    <span>
                      {it.quantity} × {it.nameAr}
                    </span>
                    <span>{formatEgp(it.unitPriceEgp * it.quantity)}</span>
                  </div>
                ))}
                <div className="pt-2.5 mt-2 border-t border-[#efe3cf]/15 flex justify-between font-bold text-[#efe3cf]">
                  <span>الإجمالي المدفوع</span>
                  <span className="font-ruqaa text-2xl">
                    {formatEgp(latestOrder.totalEgp)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStep('bag');
                onClose();
              }}
              className="w-full mt-6 h-12 rounded-xl bg-[#efe3cf] text-[#16120f] font-ruqaa text-xl font-bold hover:bg-[#f6ecdc]"
            >
              العودة للموقع
            </button>
          </div>
        )}

        {/* Order History View */}
        {step === 'history' && (
          <div className="flex-1 overflow-y-auto ss-custom-scroll p-6 space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-[#958a80] text-center py-12">
                لا توجد طلبات سابقة مسجلة حتى الآن.
              </p>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.orderNumber}
                  className="p-4 rounded-xl bg-[#141211] border border-[#efe3cf]/12 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span dir="ltr" className="text-sm font-bold text-[#efe3cf] tabular-nums">
                      #{ord.orderNumber}
                    </span>
                    <span className="text-xs text-[#958a80]">{ord.createdAt}</span>
                  </div>
                  <p className="text-xs text-[#958a80]">
                    {ord.items.map((i) => `${i.quantity}× ${i.nameAr}`).join(' · ')}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#efe3cf]/10 text-xs">
                    <span className="text-[#b9803a]">{ord.paymentLabelAr}</span>
                    <span className="font-bold text-[#efe3cf] tabular-nums">
                      {formatEgp(ord.totalEgp)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
