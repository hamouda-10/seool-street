import type {
  DropBuildSectionData,
  PaymentMethodId,
  Product,
  ProductAddon,
  ProductCategory,
  WalletProviderId,
} from '../types';

export const FREE_DELIVERY_THRESHOLD_EGP = 600;
export const STANDARD_DELIVERY_FEE_EGP = 45;

export const COMMON_ADDONS: ProductAddon[] = [
  { id: 'addon-kimchi', nameAr: 'كيمتشي بيتي مخمّر', priceEgp: 45 },
  { id: 'addon-gochujang', nameAr: 'صلصة جوتشوجانج إضافية', priceEgp: 25 },
  { id: 'addon-egg', nameAr: 'بيض عيون مقرمش', priceEgp: 30 },
  { id: 'addon-yuzu', nameAr: 'عصير يوزو كوري بارد', priceEgp: 85 },
];

export const SIGNATURE_SAUCES = ['ثوم وصويا', 'يانجنيوم حار', 'زبدة وعسل'];

export const DROP_BUILD_SECTIONS: DropBuildSectionData[] = [
  {
    id: 0,
    productId: 'stone-bowl-bibimbap',
    tabLabelAr: 'بيبيمباب',
    titleLines: ['وعاء الحجر', 'الساخن'],
    descriptionAr: 'أرز مقرمش ساخن. لحم بولجوجي متبّل. صلصة جوتشوجانج الأصلية.',
    priceEgp: 395,
    revealTime: 2.0,
    startStillUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184622_013f0a17-3d41-49a1-882a-6078dee5193c.png&w=1920&q=85',
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_184711_d059fa76-242b-4d56-897a-73776729d4f7.mp4',
    finishedPlateUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184531_4c1d66bb-d81d-4b3f-a4df-5b0837613dc9.png&w=1920&q=85',
    plateAltAr: 'وعاء حجر بيبيمباب باللحم الكوري',
    hasStepper: true,
    hasLeftScrim: false,
  },
  {
    id: 1,
    productId: 'bamboo-steamer-dumplings',
    tabLabelAr: 'دامبلينج',
    titleLines: ['سلة البخار', 'الكورية'],
    descriptionAr: 'لحم مفروم وثوم معمر. صوص الصويا بالفلفل الحار. اثنتا عشرة قطعة.',
    priceEgp: 295,
    revealTime: 2.2,
    startStillUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184624_3c9880c6-a7ed-4338-865e-1dee58fff0a8.png&w=1920&q=85',
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_184714_1d925bed-7735-4b54-88fb-7e8dd1e6fd54.mp4',
    finishedPlateUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184537_8af92c4e-97aa-4845-a6ca-0ce8ff63b28f.png&w=1920&q=85',
    plateAltAr: 'دامبلينج كوري مطهو على البخار في سلة خيزران',
    hasLeftScrim: true,
  },
  {
    id: 2,
    productId: 'crunch-bucket-chicken',
    tabLabelAr: 'دجاج مقلي',
    titleLines: ['مقلاة القرمشة', 'الكورية'],
    descriptionAr: 'مقلي مرتين لقرمشة استثنائية. طلاء لامع غني. سمسم محمّص.',
    sizeAr: '٨ قطع',
    priceEgp: 435,
    revealTime: 1.9,
    startStillUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184626_0ba33727-a4ae-48c6-956b-b7b21f6a337d.png&w=1920&q=85',
    videoUrl:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_184718_b4dc50b9-9931-46a3-929a-765435f3cb91.mp4',
    finishedPlateUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261212_184544_ef140212-c090-4256-a78a-b814a7214469.png&w=1920&q=85',
    plateAltAr: 'دجاج كوري مقلي بالسمسم والطلاء اللامع',
    sauces: SIGNATURE_SAUCES,
    hasLeftScrim: false,
  },
];

export const CATEGORY_FILTERS: { id: ProductCategory; labelAr: string }[] = [
  { id: 'all', labelAr: 'كل الأصناف' },
  { id: 'bibimbap', labelAr: 'أطباق البيبيمباب والأرز' },
  { id: 'dumplings', labelAr: 'دامبلينج ومقبلات الشارع' },
  { id: 'chicken', labelAr: 'الدجاج الكوري والمقرمشات' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'stone-bowl-bibimbap',
    nameAr: 'وعاء الحجر الساخن — بيبيمباب بولجوجي',
    shortTitleAr: 'وعاء الحجر الساخن',
    category: 'bibimbap',
    categoryLabelAr: 'أطباق البيبيمباب والأرز',
    priceEgp: 395,
    portionAr: 'وعاء حجري ٥٢٠ جم',
    descriptionAr:
      'أرز كوري ساخن في وعاء حجري بدرجة ٣٠٠ مئوية مع شرائح لحم بولجوجي متبّلة، جزر، فطر شيتاكي، سبانخ، صفار بيض طازج وصلصة جوتشوجانج.',
    ingredientsAr: ['لحم بقري بولجوجي حلال', 'أرز كوري قصير الحبة', 'فطر شيتاكي', 'جوتشوجانج أصلي', 'سمسم محمّص'],
    image: DROP_BUILD_SECTIONS[0].finishedPlateUrl,
    prepTimeAr: '١٥ دقيقة',
    isSignature: true,
    spiceLevels: ['عادي', 'متوسط الحرارة', 'حار كوري'],
    addons: COMMON_ADDONS,
  },
  {
    id: 'spicy-shrimp-bibimbap',
    nameAr: 'بيبيمباب الجمبري الحار بالسمسم',
    shortTitleAr: 'بيبيمباب الجمبري الحار',
    category: 'bibimbap',
    categoryLabelAr: 'أطباق البيبيمباب والأرز',
    priceEgp: 465,
    portionAr: 'وعاء حجري ٥٠٠ جم',
    descriptionAr:
      'جمبري جامبو مشوي على اللهب بصلصة الثوم والفلفل الكوري فوق طبقة من الأرز المقرمش، خضروات موسمية مقلّبة بالسمسم وصفار بيض ذهبي.',
    ingredientsAr: ['جمبري جامبو طازج', 'سبانخ بزيت السمسم', 'فلفل أحمر كوري', 'أرز مقرمش', 'بصل أخضر'],
    image: '/src/assets/images/bibimbap_spicy_shrimp_1797156726929.jpg',
    prepTimeAr: '١٦ دقيقة',
    spiceLevels: ['متوسط الحرارة', 'حار كوري', 'نار سيول'],
    addons: COMMON_ADDONS,
  },
  {
    id: 'kimchi-chicken-rice',
    nameAr: 'كيمتشي بوكومباب بالدجاج المشوي',
    shortTitleAr: 'أرز كيمتشي بالدجاج',
    category: 'bibimbap',
    categoryLabelAr: 'أطباق البيبيمباب والأرز',
    priceEgp: 345,
    portionAr: 'طبق مشبع ٤٨٠ جم',
    descriptionAr:
      'أرز مقلي على الووك مع كيمتشي شارع سيول المخمّر منزلياً، شرائح دجاج مشوي على الفحم بصلصة الترياكي الكورية، بيض مقلي مقرمش وأعشاب نوري.',
    ingredientsAr: ['دجاج مشوي متبّل', 'كيمتشي مخمّر منزلي', 'أعشاب نوري محمّصة', 'بيض مقلي', 'زيت سمسم'],
    image: '/src/assets/images/kimchi_chicken_bowl_1797156725335.jpg',
    prepTimeAr: '١٢ دقيقة',
    spiceLevels: ['عادي', 'متوسط الحرارة', 'حار كوري'],
    addons: COMMON_ADDONS,
  },
  {
    id: 'bamboo-steamer-dumplings',
    nameAr: 'سلة البخار — دامبلينج كوري أصيل',
    shortTitleAr: 'سلة البخار الكورية',
    category: 'dumplings',
    categoryLabelAr: 'دامبلينج ومقبلات الشارع',
    priceEgp: 295,
    portionAr: '١٢ قطعة مع صوص الصويا الحار',
    descriptionAr:
      'اثنتا عشرة قطعة دامبلينج مطوية يدوياً، محشوة باللحم المتبّل والثوم المعمر والزنجبيل، مطهوة على البخار داخل سلة خيزران وتُقدّم مع صوص الصويا بالسمسم.',
    ingredientsAr: ['عجينة رقيقة يدوية', 'لحم بقري حلال مفروم', 'ثوم معمر وزنجبيل', 'صوص صويا بالفلفل والسمسم'],
    image: DROP_BUILD_SECTIONS[1].finishedPlateUrl,
    prepTimeAr: '١٠ دقائق',
    isSignature: true,
    spiceLevels: ['صوص عادي', 'صوص حار'],
    addons: COMMON_ADDONS,
  },
  {
    id: 'crispy-pan-mandu',
    nameAr: 'ماندُو مقرمش محمّر بالمقلاة',
    shortTitleAr: 'ماندُو مقلي مقرمش',
    category: 'dumplings',
    categoryLabelAr: 'دامبلينج ومقبلات الشارع',
    priceEgp: 255,
    portionAr: '٨ قطع مقرمشة',
    descriptionAr:
      'فطائر ماندُو الكورية محمّرة على قاعدة ذهبية مقرمشة بحواف رقيقة، محشوة بالخضروات الكورية واللحم المتبّل مع غموس الصويا والخل الأسود.',
    ingredientsAr: ['ماندُو محمّر بالمقلاة', 'كرنب وجزر وشعرية زجاجية', 'لحم متبّل حلال', 'غموس الصويا والسمسم'],
    image: '/src/assets/images/crispy_pan_mandu_1797156724821.jpg',
    prepTimeAr: '١٠ دقائق',
    spiceLevels: ['صوص عادي', 'صوص حار'],
    addons: COMMON_ADDONS,
  },
  {
    id: 'cheesy-tteokbokki',
    nameAr: 'توكبوكي بصلصة الجوتشوجانج والجبن',
    shortTitleAr: 'توكبوكي بالجبن المذاب',
    category: 'dumplings',
    categoryLabelAr: 'دامبلينج ومقبلات الشارع',
    priceEgp: 275,
    portionAr: 'مقلاة ساخنة ٤٢٠ جم',
    descriptionAr:
      'كعك الأرز الكوري المطاطي مطهو في صلصة الجوتشوجانج الغنية مع شرائح كعك السمك ومغطى بطبقة وفيرة من جبن الموزاريلا الذائب على اللهب.',
    ingredientsAr: ['كعك أرز كوري طازج', 'موزاريلا ذائبة', 'صلصة جوتشوجانج حلوة وحارة', 'سمسم وبصل أخضر'],
    image: '/src/assets/images/cheesy_tteokbokki_1797156724554.jpg',
    prepTimeAr: '١٢ دقيقة',
    spiceLevels: ['متوسط الحرارة', 'حار كوري', 'نار سيول'],
    addons: COMMON_ADDONS,
  },
  {
    id: 'crunch-bucket-chicken',
    nameAr: 'مقلاة القرمشة — دجاج كوري مقلي',
    shortTitleAr: 'مقلاة القرمشة الكورية',
    category: 'chicken',
    categoryLabelAr: 'الدجاج الكوري والمقرمشات',
    priceEgp: 435,
    portionAr: '٨ قطع كبيرة خالية من العظم',
    descriptionAr:
      'قطع دجاج طازجة مقلية مرتين للحصول على طبقة رقيقة شديدة القرمشة، مغلّفة بالصلصة الكورية التي تختارها ومزينة بالسمسم المحمّص والبصل الأخضر.',
    ingredientsAr: ['دجاج طازج مقلي مرتين', 'اختيارك من ٣ صلصات كورية', 'سمسم أبيض محمّص', 'فجل كوري مخلل'],
    image: DROP_BUILD_SECTIONS[2].finishedPlateUrl,
    prepTimeAr: '١٤ دقيقة',
    isSignature: true,
    sauces: SIGNATURE_SAUCES,
    spiceLevels: ['عادي', 'متوسط الحرارة', 'حار كوري'],
    addons: COMMON_ADDONS,
  },
  {
    id: 'yangnyeom-wings',
    nameAr: 'أجنحة دجاج يانجنيوم بالسمسم والعسل',
    shortTitleAr: 'أجنحة يانجنيوم المقرمشة',
    category: 'chicken',
    categoryLabelAr: 'الدجاج الكوري والمقرمشات',
    priceEgp: 330,
    portionAr: '١٠ أجنحة مقرمشة',
    descriptionAr:
      'عشر أجنحة دجاج مقرمشة مزدوجة القلي مغمورة بصلصة يانجنيوم الكورية الحلوة والحارة، مع رشة سوداني محمّص مجروش وسمسم طازج.',
    ingredientsAr: ['١٠ أجنحة دجاج مقرمشة', 'صلصة يانجنيوم بالعسل', 'فول سوداني محمّص', 'بصل أخضر طازج'],
    image: '/src/assets/images/yangnyeom_wings_1797156728614.jpg',
    prepTimeAr: '١٣ دقيقة',
    sauces: ['يانجنيوم حار', 'ثوم وصويا', 'زبدة وعسل'],
    spiceLevels: ['عادي', 'متوسط الحرارة', 'حار كوري'],
    addons: COMMON_ADDONS,
  },
  {
    id: 'korean-mozzarella-corndog',
    nameAr: 'كورن دوج كوري بالموزاريلا والبطاطس',
    shortTitleAr: 'كورن دوج موزاريلا',
    category: 'chicken',
    categoryLabelAr: 'الدجاج الكوري والمقرمشات',
    priceEgp: 195,
    portionAr: '٢ سيخ كبير',
    descriptionAr:
      'أشهر وجبات شوارع سيول — قلب غني بجبن الموزاريلا الذائب مغطى بمكعبات البطاطس المقرمشة الذهبية، ومزيّن بصوص المستردة بالعسل والجوتشوجانج.',
    ingredientsAr: ['جبن موزاريلا كامل', 'مكعبات بطاطس مقرمشة', 'مستردة بالعسل', 'صلصة جوتشوجانج حلوة'],
    image: '/src/assets/images/korean_corndog_1797156728125.jpg',
    prepTimeAr: '٩ دقائق',
    spiceLevels: ['عادي', 'صوص حار'],
    addons: COMMON_ADDONS,
  },
];

export const CAIRO_GIZA_ZONES: { label: string; eta: string }[] = [
  { label: 'القاهرة — الزمالك وجاردن سيتي', eta: '٢٥ - ٣٥ دقيقة' },
  { label: 'القاهرة — المعادي ودجلة', eta: '٣٠ - ٤٠ دقيقة' },
  { label: 'القاهرة — التجمع الخامس والقاهرة الجديدة', eta: '٣٠ - ٤٥ دقيقة' },
  { label: 'القاهرة — مصر الجديدة ومدينة نصر', eta: '٣٠ - ٤٥ دقيقة' },
  { label: 'الجيزة — المهندسين والدقي', eta: '٢٥ - ٣٥ دقيقة' },
  { label: 'الجيزة — الشيخ زايد و٦ أكتوبر', eta: '٣٥ - ٤٥ دقيقة' },
];

export const EGYPT_PAYMENT_METHODS: {
  id: PaymentMethodId;
  titleAr: string;
  subtitleAr: string;
  badgeText: string;
}[] = [
  {
    id: 'card',
    titleAr: 'بطاقة بنكية أو ميزة',
    subtitleAr: 'Visa · Mastercard · Meeza بالجنيه المصري',
    badgeText: 'دفع فوري آمن',
  },
  {
    id: 'instapay',
    titleAr: 'إنستا باي (InstaPay)',
    subtitleAr: 'تحويل لحظي مباشر من حسابك البنكي في مصر',
    badgeText: 'بدون رسوم إضافية',
  },
  {
    id: 'wallet',
    titleAr: 'محفظة إلكترونية',
    subtitleAr: 'فودافون كاش · أورنج كاش · اتصالات كاش · WE Pay',
    badgeText: 'تأكيد برقم الهاتف',
  },
  {
    id: 'fawry',
    titleAr: 'فوري باي (Fawry)',
    subtitleAr: 'كود مرجعي للدفع عبر تطبيق ماي فوري أو أي منفذ',
    badgeText: 'صالح ٢٤ ساعة',
  },
  {
    id: 'cod',
    titleAr: 'الدفع عند الاستلام',
    subtitleAr: 'نقداً بالجنيه المصري أو بالبطاقة لدى المندوب',
    badgeText: 'كاش أو فيزا',
  },
];

export const WALLET_PROVIDERS: { id: WalletProviderId; nameAr: string }[] = [
  { id: 'vodafone', nameAr: 'فودافون كاش' },
  { id: 'orange', nameAr: 'أورنج كاش' },
  { id: 'etisalat', nameAr: 'اتصالات كاش' },
  { id: 'we', nameAr: 'WE Pay' },
];

export function formatEgp(amount: number): string {
  return `${amount.toLocaleString('en-US')} ج.م`;
}
