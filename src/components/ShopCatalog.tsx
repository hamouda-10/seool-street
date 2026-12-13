import { useMemo, useState } from 'react';
import {
  CATEGORY_FILTERS,
  FREE_DELIVERY_THRESHOLD_EGP,
  PRODUCTS,
  formatEgp,
} from '../data/menuData';
import type { Product, ProductAddon, ProductCategory } from '../types';
import { Check, Minus, Plus, Search, SlidersHorizontal, X } from 'lucide-react';

interface ShopCatalogProps {
  initialCategory: ProductCategory;
  onCategoryChange: (cat: ProductCategory) => void;
  onAddToCart: (
    product: Product,
    quantity: number,
    options?: {
      selectedSauce?: string;
      selectedSpice?: string;
      selectedAddons?: ProductAddon[];
    }
  ) => void;
  onBackToInteractiveMenu: () => void;
}

type SortMode = 'featured' | 'price-asc' | 'price-desc';

function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-[#141211] flex flex-col items-center justify-center p-6 text-center">
        <span className="font-ruqaa text-2xl text-[#efe3cf]/80">{alt}</span>
        <span className="text-xs text-[#958a80] mt-2">شارع سيول — مطبخ كوري</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
    />
  );
}

export default function ShopCatalog({
  initialCategory,
  onCategoryChange,
  onAddToCart,
  onBackToInteractiveMenu,
}: ShopCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [modalSauce, setModalSauce] = useState<string | undefined>(undefined);
  const [modalSpice, setModalSpice] = useState<string>('');
  const [modalAddons, setModalAddons] = useState<ProductAddon[]>([]);
  const [quickAddedId, setQuickAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (initialCategory !== 'all' && p.category !== initialCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.nameAr.toLowerCase().includes(q) ||
        p.descriptionAr.toLowerCase().includes(q) ||
        p.categoryLabelAr.toLowerCase().includes(q)
      );
    });

    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => a.priceEgp - b.priceEgp);
    }
    if (sortMode === 'price-desc') {
      return [...list].sort((a, b) => b.priceEgp - a.priceEgp);
    }
    return list;
  }, [initialCategory, searchQuery, sortMode]);

  const openModal = (product: Product) => {
    setSelectedProduct(product);
    setModalQty(1);
    setModalSauce(product.sauces?.[0]);
    setModalSpice(product.spiceLevels[0] ?? 'عادي');
    setModalAddons([]);
  };

  const toggleAddon = (addon: ProductAddon) => {
    setModalAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const handleQuickAdd = (product: Product) => {
    onAddToCart(product, 1, {
      selectedSauce: product.sauces?.[0],
      selectedSpice: product.spiceLevels[0],
      selectedAddons: [],
    });
    setQuickAddedId(product.id);
    window.setTimeout(() => {
      setQuickAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  const handleConfirmModal = () => {
    if (!selectedProduct) return;
    onAddToCart(selectedProduct, modalQty, {
      selectedSauce: modalSauce,
      selectedSpice: modalSpice,
      selectedAddons: modalAddons,
    });
    setSelectedProduct(null);
  };

  const modalUnitTotal = selectedProduct
    ? selectedProduct.priceEgp +
      modalAddons.reduce((sum, a) => sum + a.priceEgp, 0)
    : 0;

  return (
    <div className="ss-scroll-page">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-24">
        {/* Editorial Storefront Header */}
        <div className="border-b border-[#efe3cf]/15 pb-8 mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm text-[#b9803a] font-medium mb-2">
              متجر شارع سيول الإلكتروني · أسعار مصرية شاملة الضريبة
            </p>
            <h1 className="font-ruqaa text-4xl sm:text-5xl text-[#efe3cf] leading-tight">
              أطباق الشارع الكوري الأصيلة
            </h1>
            <p className="text-[#958a80] text-base mt-3 leading-relaxed">
              تشكيلة متكاملة من أطباق البيبيمباب الحجرية، الدامبلينج المطهو بالبخار والمحمّر، والدجاج الكوري المقرمش — تُحضّر طازجة وتصلك ساخنة مع توصيل مجاني للطلبات فوق{' '}
              <span className="text-[#efe3cf] tabular-nums">
                {formatEgp(FREE_DELIVERY_THRESHOLD_EGP)}
              </span>
              .
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToInteractiveMenu}
            className="self-start lg:self-end text-sm text-[#efe3cf]/80 hover:text-[#efe3cf] border border-[#efe3cf]/25 rounded-lg px-4 py-2.5 transition-colors whitespace-nowrap shrink-0"
          >
            العودة للعرض التفاعلي للأطباق
          </button>
        </div>

        {/* Filter Bar + Search & Sort */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div
            className="flex items-center gap-1 p-1 bg-[#141211] border border-[#efe3cf]/15 rounded-xl overflow-x-auto"
            role="tablist"
            aria-label="تصنيفات المتجر"
          >
            {CATEGORY_FILTERS.map((cat) => {
              const active = initialCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat.id)}
                  className={`px-4 py-2 text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#8a6a3c] text-[#f6ecdc] font-medium'
                      : 'text-[#958a80] hover:text-[#efe3cf]'
                  }`}
                >
                  {cat.labelAr}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="relative flex-1 md:w-60">
              <Search
                className="w-4 h-4 text-[#958a80] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن طبق..."
                aria-label="ابحث في قائمة المتجر"
                className="w-full bg-[#141211] border border-[#efe3cf]/20 rounded-xl py-2.5 pr-10 pl-3 text-sm text-[#efe3cf] placeholder:text-[#958a80] focus:border-[#b9803a] transition-colors"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                className="w-4 h-4 text-[#958a80] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="ترتيب المنتجات"
                className="bg-[#141211] border border-[#efe3cf]/20 rounded-xl py-2.5 pr-9 pl-4 text-sm text-[#efe3cf] appearance-none cursor-pointer focus:border-[#b9803a]"
              >
                <option value="featured">الأكثر تميزاً</option>
                <option value="price-asc">السعر: الأقل أولاً</option>
                <option value="price-desc">السعر: الأعلى أولاً</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border border-[#efe3cf]/10 rounded-2xl bg-[#141211]">
            <p className="font-ruqaa text-2xl text-[#efe3cf] mb-2">
              لا توجد أطباق مطابقة لبحثك
            </p>
            <p className="text-sm text-[#958a80] mb-5">
              جرّب البحث بكلمة أخرى أو تصفح كل أصناف شارع سيول.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onCategoryChange('all');
              }}
              className="px-5 py-2.5 rounded-lg bg-[#efe3cf] text-[#16120f] text-sm font-medium"
            >
              عرض جميع الأصناف
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => {
              const isJustAdded = quickAddedId === product.id;
              return (
                <article
                  key={product.id}
                  className="group bg-[#141211] border border-[#efe3cf]/12 rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#efe3cf]/25"
                >
                  <button
                    type="button"
                    onClick={() => openModal(product)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#0c0b0b] text-right block"
                    aria-label={`عرض تفاصيل ${product.nameAr}`}
                  >
                    <ProductImage src={product.image} alt={product.nameAr} />
                  </button>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-[#958a80] mb-2">
                      <span>{product.categoryLabelAr}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.portionAr}</span>
                      {product.isSignature && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#b9803a]">طبق رئيسي</span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => openModal(product)}
                      className="text-right font-ruqaa text-2xl text-[#efe3cf] leading-snug hover:text-[#f6ecdc] transition-colors"
                    >
                      {product.shortTitleAr}
                    </button>

                    <p className="text-sm text-[#958a80] mt-2 leading-relaxed line-clamp-2 flex-1">
                      {product.descriptionAr}
                    </p>

                    <div className="pt-4 mt-5 border-t border-[#efe3cf]/10 flex items-center justify-between gap-3">
                      <div className="tabular-nums">
                        <span className="font-ruqaa text-2xl text-[#efe3cf]">
                          {product.priceEgp}
                        </span>
                        <span className="text-xs text-[#b9803a] mr-1.5 font-medium">
                          ج.م
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openModal(product)}
                          className="px-3 py-2 text-xs text-[#efe3cf]/85 border border-[#efe3cf]/25 rounded-lg hover:border-[#efe3cf]/50 transition-colors whitespace-nowrap"
                        >
                          تخصيص
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          className="px-4 py-2 text-xs font-bold rounded-lg bg-[#efe3cf] text-[#16120f] hover:bg-[#f6ecdc] active:scale-[0.98] transition-all whitespace-nowrap inline-flex items-center gap-1.5"
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>أُضيف</span>
                            </>
                          ) : (
                            <span>أضف للسلة</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Quiet Egyptian Payment Trust Footer Strip */}
        <div className="mt-16 pt-8 border-t border-[#efe3cf]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#958a80]">
          <div>
            <span className="text-[#efe3cf] font-medium">خيارات الدفع المتاحة في مصر:</span>{' '}
            فيزا وماستركارد وميزة · إنستا باي · فودافون وأورنج واتصالات كاش · فوري باي · الدفع عند الاستلام
          </div>
          <div className="tabular-nums text-xs">
            التحضير الفوري خلال ١٠ – ١٦ دقيقة
          </div>
        </div>
      </div>

      {/* Product Customization Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-[#141211] border border-[#efe3cf]/20 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto ss-custom-scroll"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-[#0c0b0b] overflow-hidden">
              <ProductImage
                src={selectedProduct.image}
                alt={selectedProduct.nameAr}
              />
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="إغلاق تفاصيل الطبق"
                className="absolute top-4 left-4 w-10 h-10 rounded-full bg-[#0c0b0b]/80 border border-[#efe3cf]/25 text-[#efe3cf] flex items-center justify-center hover:bg-[#0c0b0b]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="text-xs text-[#958a80] flex items-center gap-2 mb-2">
                <span>{selectedProduct.categoryLabelAr}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProduct.portionAr}</span>
                <span aria-hidden="true">·</span>
                <span>التحضير {selectedProduct.prepTimeAr}</span>
              </div>

              <h2
                id="product-modal-title"
                className="font-ruqaa text-3xl sm:text-4xl text-[#efe3cf] leading-snug"
              >
                {selectedProduct.nameAr}
              </h2>

              <p className="text-sm text-[#958a80] mt-3 leading-relaxed">
                {selectedProduct.descriptionAr}
              </p>

              <p className="text-xs text-[#efe3cf]/70 mt-3">
                المكونات: {selectedProduct.ingredientsAr.join(' · ')}
              </p>

              {/* Sauce Selector */}
              {selectedProduct.sauces && selectedProduct.sauces.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-medium text-[#efe3cf] mb-2.5">
                    اختر الصلصة الكورية
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.sauces.map((sauce) => (
                      <button
                        key={sauce}
                        type="button"
                        onClick={() => setModalSauce(sauce)}
                        className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                          modalSauce === sauce
                            ? 'bg-[#8a6a3c] border-[#b9803a] text-[#f6ecdc]'
                            : 'bg-transparent border-[#efe3cf]/25 text-[#efe3cf]/85 hover:border-[#efe3cf]/50'
                        }`}
                      >
                        {sauce}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Spice Level */}
              <div className="mt-6">
                <p className="text-sm font-medium text-[#efe3cf] mb-2.5">
                  درجة الحرارة
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedProduct.spiceLevels.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setModalSpice(lvl)}
                      className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                        modalSpice === lvl
                          ? 'bg-[#8a6a3c] border-[#b9803a] text-[#f6ecdc]'
                          : 'bg-transparent border-[#efe3cf]/25 text-[#efe3cf]/85 hover:border-[#efe3cf]/50'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add-ons */}
              <div className="mt-6">
                <p className="text-sm font-medium text-[#efe3cf] mb-2.5">
                  إضافات جانبية (اختياري)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedProduct.addons.map((addon) => {
                    const checked = modalAddons.some((a) => a.id === addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl border text-sm transition-colors ${
                          checked
                            ? 'bg-[#1c1918] border-[#b9803a] text-[#efe3cf]'
                            : 'bg-[#0c0b0b]/60 border-[#efe3cf]/15 text-[#efe3cf]/80 hover:border-[#efe3cf]/35'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center ${
                              checked
                                ? 'bg-[#b9803a] border-[#b9803a] text-[#16120f]'
                                : 'border-[#efe3cf]/40'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                          <span>{addon.nameAr}</span>
                        </span>
                        <span className="tabular-nums text-xs text-[#b9803a]">
                          +{formatEgp(addon.priceEgp)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contiguous Purchase Footer */}
              <div className="mt-8 pt-5 border-t border-[#efe3cf]/15 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div className="flex items-center justify-between sm:justify-start gap-4">
                  <div className="flex items-center border border-[#efe3cf]/30 rounded-xl h-12 px-3 gap-5">
                    <button
                      type="button"
                      aria-label="تقليل الكمية"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      className="text-[#efe3cf] hover:opacity-75 p-1"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="tabular-nums font-bold text-base text-[#efe3cf]">
                      {modalQty}
                    </span>
                    <button
                      type="button"
                      aria-label="زيادة الكمية"
                      onClick={() => setModalQty((q) => Math.min(9, q + 1))}
                      className="text-[#efe3cf] hover:opacity-75 p-1"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="tabular-nums text-left sm:text-right">
                    <div className="text-xs text-[#958a80]">الإجمالي</div>
                    <div className="font-ruqaa text-2xl text-[#efe3cf]">
                      {formatEgp(modalUnitTotal * modalQty)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmModal}
                  className="h-12 px-7 rounded-xl bg-[#efe3cf] text-[#16120f] font-ruqaa text-xl font-bold hover:bg-[#f6ecdc] active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  أضف إلى السلة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
