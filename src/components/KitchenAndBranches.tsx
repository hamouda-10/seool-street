import { DROP_BUILD_SECTIONS } from '../data/menuData';
import type { AppView } from '../types';

interface KitchenAndBranchesProps {
  mode: 'kitchen' | 'visit';
  onNavigate: (view: AppView) => void;
}

export default function KitchenAndBranches({
  mode,
  onNavigate,
}: KitchenAndBranchesProps) {
  if (mode === 'kitchen') {
    return (
      <div className="ss-scroll-page">
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8 pt-12 pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm text-[#b9803a] mb-3">فلسفة مطبخ شارع سيول</p>
              <h1 className="font-ruqaa text-4xl sm:text-6xl text-[#efe3cf] leading-tight">
                نار عالية، مكونات طازجة، ونكهة كورية أصيلة
              </h1>
              <p className="text-[#958a80] text-base leading-relaxed mt-5">
                في شارع سيول نؤمن أن سر طعام الشارع الكوري يكمن في اللحظة الحاسمة:
                وعاء حجر الدولسوت الذي يُسخّن حتى ٣٠٠ درجة مئوية لتكوين طبقة الأرز
                المقرمش الذهبية، والدجاج الذي يُقلى مرتين ليبقى هشّاً تحت الطلاء
                اللامع، والدامبلينج الذي يُطوى يدوياً كل صباح.
              </p>

              <div className="mt-8 grid grid-cols-3 gap-5 pt-7 border-t border-[#efe3cf]/15">
                <div>
                  <div className="font-ruqaa text-3xl text-[#efe3cf] tabular-nums">
                    300°C
                  </div>
                  <div className="text-xs text-[#958a80] mt-1">
                    حرارة أوعية الحجر
                  </div>
                </div>
                <div>
                  <div className="font-ruqaa text-3xl text-[#efe3cf] tabular-nums">
                    72 ساعة
                  </div>
                  <div className="text-xs text-[#958a80] mt-1">
                    تخمير الكيمتشي المنزلي
                  </div>
                </div>
                <div>
                  <div className="font-ruqaa text-3xl text-[#efe3cf] tabular-nums">
                    100%
                  </div>
                  <div className="text-xs text-[#958a80] mt-1">
                    لحوم ودواجن حلال طازجة
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="px-6 py-3 rounded-xl bg-[#efe3cf] text-[#16120f] font-ruqaa text-xl font-bold hover:bg-[#f6ecdc] transition-colors"
                >
                  اطلب من المتجر الآن
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="px-5 py-3 rounded-xl border border-[#efe3cf]/25 text-sm text-[#efe3cf] hover:border-[#efe3cf]/50 transition-colors"
                >
                  شاهد تحضير الأطباق
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#efe3cf]/12 h-full min-h-[340px] bg-[#141211]">
                <img
                  src={DROP_BUILD_SECTIONS[0].finishedPlateUrl}
                  alt="وعاء الحجر الساخن في مطبخ شارع سيول"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 3 Culinary Pillars */}
          <div className="mt-20 pt-12 border-t border-[#efe3cf]/15 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <span className="text-xs text-[#b9803a]">٠١. صلصات منزلية</span>
              <h2 className="font-ruqaa text-2xl text-[#efe3cf] mt-2">
                الجوتشوجانج والصويا المعتّقة
              </h2>
              <p className="text-sm text-[#958a80] mt-2.5 leading-relaxed">
                نستورد معجون الفلفل الكوري الأصلي ونمزجه يومياً بالثوم المحمّص،
                العسل المصري الطبيعي، وزيت السمسم المعصور على البارد.
              </p>
            </div>
            <div>
              <span className="text-xs text-[#b9803a]">٠٢. القرمشة المزدوجة</span>
              <h2 className="font-ruqaa text-2xl text-[#efe3cf] mt-2">
                دجاج كوري مقلي على مرحلتين
              </h2>
              <p className="text-sm text-[#958a80] mt-2.5 leading-relaxed">
                تغليفة نشا خفيفة تُقلى مرتين لتحتفظ بقرمشتها طوال رحلة التوصيل،
                وتُقلّب في الصلصة الساخنة قبل التغليف مباشرة.
              </p>
            </div>
            <div>
              <span className="text-xs text-[#b9803a]">٠٣. تغليف يحفظ الحرارة</span>
              <h2 className="font-ruqaa text-2xl text-[#efe3cf] mt-2">
                من اللهب إلى مائدتك ساخناً
              </h2>
              <p className="text-sm text-[#958a80] mt-2.5 leading-relaxed">
                أوعية حرارية محكمة تحافظ على البخار والصلصات منفصلة عند الحاجة
                لتستمتع بكل طبق كما لو كنت جالساً أمام المطبخ المفتوح.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Visit / Branches View
  const branches = [
    {
      name: 'فرع الزمالك — المطبخ الرئيسي',
      address: '٢٦ شارع البرازيل، الزمالك، القاهرة',
      hours: 'يومياً من ١٢ ظهراً حتى ١ بعد منتصف الليل',
      phone: '02 2736 4410',
      coverage: 'يخدم الزمالك، المهندسين، الدقي، جاردن سيتي ووسط البلد',
    },
    {
      name: 'فرع القاهرة الجديدة — التجمع الخامس',
      address: 'ممشى O1، شارع التسعين الشمالي، التجمع الخامس',
      hours: 'يومياً من ١٢ ظهراً حتى ٢ بعد منتصف الليل',
      phone: '02 2561 8820',
      coverage: 'يخدم التجمع الخامس، الرحاب، مدينتي ومدينة نصر',
    },
    {
      name: 'فرع الشيخ زايد — أركان بلازا',
      address: 'المدخل الغربي، محور ٢٦ يوليو، الشيخ زايد، الجيزة',
      hours: 'يومياً من ١ ظهراً حتى ١ بعد منتصف الليل',
      phone: '02 3851 9040',
      coverage: 'يخدم الشيخ زايد، ٦ أكتوبر وبيفرلي هيلز',
    },
  ];

  return (
    <div className="ss-scroll-page">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8 pt-12 pb-24">
        <div className="max-w-2xl mb-12">
          <p className="text-sm text-[#b9803a] mb-2">زورونا أو اطلبوا أونلاين</p>
          <h1 className="font-ruqaa text-4xl sm:text-6xl text-[#efe3cf] leading-tight">
            فروع شارع سيول في مصر
          </h1>
          <p className="text-[#958a80] text-base mt-3 leading-relaxed">
            ثلاثة مطابخ مفتوحة في القاهرة والجيزة — استمتع بأجواء الطهي الحي أو
            اطلب مباشرة عبر المتجر بجميع وسائل الدفع المحلية.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {branches.map((br) => (
            <div
              key={br.name}
              className="p-6 rounded-2xl bg-[#141211] border border-[#efe3cf]/12 flex flex-col justify-between"
            >
              <div>
                <h2 className="font-ruqaa text-2xl text-[#efe3cf]">
                  {br.name}
                </h2>
                <p className="text-sm text-[#efe3cf]/85 mt-3">{br.address}</p>
                <p className="text-xs text-[#958a80] mt-2">{br.hours}</p>
                <p className="text-xs text-[#958a80] mt-4 pt-4 border-t border-[#efe3cf]/10 leading-relaxed">
                  {br.coverage}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <span dir="ltr" className="text-sm text-[#b9803a] tabular-nums">
                  {br.phone}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="text-xs text-[#efe3cf] hover:text-[#b9803a] transition-colors"
                >
                  اطلب من هذا الفرع ←
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 p-8 rounded-2xl bg-[#141211] border border-[#efe3cf]/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-ruqaa text-3xl text-[#efe3cf]">
              الخط الساخن للطلبات والضيافة
            </h2>
            <p className="text-sm text-[#958a80] mt-1.5">
              متاح يومياً من ١٢ ظهراً وحتى ١ صباحاً · توصيل سريع خلال ٢٥ – ٤٥ دقيقة
            </p>
          </div>
          <div className="flex items-center gap-5">
            <span dir="ltr" className="font-ruqaa text-4xl text-[#b9803a] tabular-nums">
              19842
            </span>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="px-6 py-3 rounded-xl bg-[#efe3cf] text-[#16120f] font-ruqaa text-xl font-bold hover:bg-[#f6ecdc]"
            >
              اطلب أونلاين
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
