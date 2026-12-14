import { proxyImg, STILL_FILES } from './rideData';

export type ProductCategory =
  | 'all'
  | 'furniture'
  | 'lighting'
  | 'fireplace_terrace'
  | 'textiles_scents';

export interface ProductVariant {
  id: string;
  label: string;
  swatch?: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  inspiredBy: string;
  priceEgp: number;
  originalPriceEgp?: number;
  image: string;
  imagePosition?: string;
  description: string;
  dimensions: string;
  material: string;
  leadTime: string;
  inStock: boolean;
  featured?: boolean;
  variants: ProductVariant[];
}

export const CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'كل المقتنيات' },
  { id: 'furniture', label: 'الأثاث الجبلي' },
  { id: 'lighting', label: 'الإضاءة المعمارية' },
  { id: 'fireplace_terrace', label: 'المدافئ والتراس' },
  { id: 'textiles_scents', label: 'المنسوجات والعطور' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'hp-cream-sofa',
    name: 'كنبة هالدين الكريمية من البوكليه والبلوط',
    subtitle: 'تصميم نحتي من ثلاث مقاعد مستوحى من أجنحة الشاليه السويسرية',
    category: 'furniture',
    categoryLabel: 'الأثاث الجبلي',
    inspiredBy: 'اللوبي الرئيسي · الطابق ٣٢',
    priceEgp: 68500,
    originalPriceEgp: 76000,
    image: '/src/assets/images/alpine_cream_sofa_1797207154069.jpg',
    description:
      'كنبة ثلاثية فاخرة منجّدة بقماش البوكليه الإيطالي بلون الثلج الكريمي مع قاعدة منحوتة من خشب البلوط الأوروبي المعالج. تمنح غرفة المعيشة دفئاً جبلياً هادئاً وتتحمل الاستخدام اليومي الفندقي.',
    dimensions: 'العرض ٢٤٠ سم × العمق ١٠٠ سم × الارتفاع ٧٨ سم',
    material: 'خشب بلوط طبيعي · قماش بوكليه مقاوم للبقع · إسفنج عالي الكثافة',
    leadTime: 'توصيل وتركيب خلال ٤ إلى ٦ أيام عمل',
    inStock: true,
    featured: true,
    variants: [
      { id: 'ivory', label: 'عاجي ثلجي', swatch: '#EAE4D8', priceDelta: 0 },
      { id: 'mist', label: 'رمادي لافندر', swatch: '#B9ACD8', priceDelta: 2500 },
      { id: 'sand', label: 'رملي دافئ', swatch: '#C9B79C', priceDelta: 0 },
    ],
  },
  {
    id: 'hp-brass-chandelier',
    name: 'ثريا حلقة النحاس وكرات الكريستال المعمارية',
    subtitle: 'إضاءة دافئة بدرجة ٢٧٠٠ كلفن معلّقة بأسلاك غير مرئية',
    category: 'lighting',
    categoryLabel: 'الإضاءة المعمارية',
    inspiredBy: 'ردهة الاستقبال الرئيسية',
    priceEgp: 42000,
    originalPriceEgp: 46500,
    image: '/src/assets/images/alpine_brass_chandelier_1797207155477.jpg',
    description:
      'قطعة إضاءة مركزية تجمع بين حلقة من النحاس المصقول يدوياً وكرات زجاجية منفوخة متدلية بمستويات هندسية مدروسة لتعكس دفء المساء الألبي داخل المساحات المفتوحة.',
    dimensions: 'القطر ١١٠ سم × ارتفاع تعليق قابل للتعديل حتى ٢٢٠ سم',
    material: 'نحاس مصقول · زجاج أوبال منفوخ يدوياً · LED قابل للتعتيم',
    leadTime: 'توصيل خلال ٣ إلى ٥ أيام عمل',
    inStock: true,
    featured: true,
    variants: [
      { id: '110cm', label: 'قطر ١١٠ سم (قياسي)', swatch: '#C6A364', priceDelta: 0 },
      { id: '140cm', label: 'قطر ١٤٠ سم (دوبلكس)', swatch: '#9E7D43', priceDelta: 9500 },
    ],
  },
  {
    id: 'hp-cedar-chair',
    name: 'كرسي استرخاء الأرز والجلد الطبيعي',
    subtitle: 'انحناءات خشبية منحوتة باليد مع وسائد جلد طبيعي بلون الرمل',
    category: 'furniture',
    categoryLabel: 'الأثاث الجبلي',
    inspiredBy: 'شاليه الطابق ٣٢',
    priceEgp: 29900,
    image: '/src/assets/images/alpine_cedar_chair_1797207152746.jpg',
    description:
      'كرسي قراءة واسترخاء بمساند ذراعين منحوتة بانسيابية من خشب الأرز الصلب، مزود بوسائد مكسوّة بجلد طبيعي ناعم يتعتّق بجمال مع مرور السنوات.',
    dimensions: 'العرض ٧٦ سم × العمق ٨٢ سم × الارتفاع ٧٩ سم',
    material: 'خشب أرز طبيعي مصمت · جلد بقري طبيعي فاخر',
    leadTime: 'توصيل خلال ٣ إلى ٥ أيام عمل',
    inStock: true,
    featured: true,
    variants: [
      { id: 'camel', label: 'جلد رملي فاتح', swatch: '#C8A57E', priceDelta: 0 },
      { id: 'espresso', label: 'جلد إسبريسو داكن', swatch: '#5E4231', priceDelta: 1500 },
    ],
  },
  {
    id: 'hp-travertine-table',
    name: 'طاولة قهوة من رخام الترافرتين والبلوط المدخّن',
    subtitle: 'سطح حجري طبيعي بمسام أصلية وقاعدة معمارية راسخة',
    category: 'furniture',
    categoryLabel: 'الأثاث الجبلي',
    inspiredBy: 'ردهة السكان ومطعم القمة',
    priceEgp: 24750,
    originalPriceEgp: 27900,
    image: '/src/assets/images/alpine_travertine_table_1797207155480.jpg',
    description:
      'طاولة قهوة منخفضة تعكس نقاء العمارة الجبلية: لوح سميك من رخام الترافرتين الطبيعي المطفي يرتكز على قاعدة مستطيلة من البلوط المدخّن بتعريق طبيعي واضح.',
    dimensions: 'الطول ١٤٠ سم × العرض ٧٥ سم × الارتفاع ٣٤ سم',
    material: 'رخام ترافرتين طبيعي معالج · خشب بلوط مدخّن',
    leadTime: 'توصيل مؤمّن خلال ٤ أيام عمل',
    inStock: true,
    featured: true,
    variants: [
      { id: '140cm', label: '١٤٠ × ٧٥ سم', swatch: '#D6C8B4', priceDelta: 0 },
      { id: '170cm', label: '١٧٠ × ٨٥ سم', swatch: '#4B3C31', priceDelta: 5250 },
    ],
  },
  {
    id: 'hp-cashmere-throw',
    name: 'بطانية كشمير ألبية منسوجة يدوياً',
    subtitle: 'مزيج فائق النعومة بلون العاج وضباب اللافندر المسائي',
    category: 'textiles_scents',
    categoryLabel: 'المنسوجات والعطور',
    inspiredBy: 'جناح البنتهاوس · الطابق ٤٨',
    priceEgp: 7900,
    image: '/src/assets/images/alpine_cashmere_throw_1797207156600.jpg',
    description:
      'بطانية دافئة وخفيفة الوزن منسوجة على الأنوال اليدوية من خيوط الكشمير الصافي وصوف الميرينو، بدرجات مستوحاة من شفق هالدين بيكس.',
    dimensions: '١٥٠ سم × ٢١٠ سم مع حواف مجدولة يدوياً',
    material: '٧٠٪ كشمير نقي · ٣٠٪ صوف ميرينو فاخر',
    leadTime: 'شحن سريع خلال ٤٨ ساعة',
    inStock: true,
    featured: true,
    variants: [
      { id: 'lav-ivory', label: 'عاجي ولافندر', swatch: '#C6BCD8', priceDelta: 0 },
      { id: 'oat', label: 'شوفان جبلي', swatch: '#DDD2C0', priceDelta: 0 },
    ],
  },
  {
    id: 'hp-pine-diffuser',
    name: 'طقم عطر الصنوبر والعنبر الدافئ مع شمعة حجرية',
    subtitle: 'معطر منزلي بزجاج كهرماني مدخّن وغطاء نحاسي مطفي',
    category: 'textiles_scents',
    categoryLabel: 'المنسوجات والعطور',
    inspiredBy: 'وصول البرج وردهة الاستقبال',
    priceEgp: 3250,
    originalPriceEgp: 3800,
    image: '/src/assets/images/alpine_pine_diffuser_1797207154840.jpg',
    description:
      'الرائحة التوقيعية لبرج هالدين بيكس: نفحات إبر الصنوبر الشتوي وخشب الأرز الممزوجة بالعنبر الدافئ والمسك الأبيض، في عبوة ٥٠٠ مل مع شمعة شمع صويا داخل وعاء حجري منحوت.',
    dimensions: 'زجاجة ٥٠٠ مل + شمعة ٣٢٠ جم (احتراق ٦٥ ساعة)',
    material: 'زيوت عطرية فرنسية · زجاج مدخّن · وعاء خرساني حجري',
    leadTime: 'شحن سريع خلال ٢٤ إلى ٤٨ ساعة',
    inStock: true,
    featured: true,
    variants: [
      { id: 'set', label: 'طقم كامل (معطر + شمعة)', swatch: '#8F622D', priceDelta: 0 },
      { id: 'diffuser-only', label: 'معطر أعواد ٥٠٠ مل فقط', swatch: '#59422C', priceDelta: -1100 },
    ],
  },
  {
    id: 'hp-linear-fireplace',
    name: 'مدفأة هالدين الخطية الذكية بالإيثانول الحيوي',
    subtitle: 'لهب حقيقي بلا دخان ولا مدخنة بإطار حجري معماري',
    category: 'fireplace_terrace',
    categoryLabel: 'المدافئ والتراس',
    inspiredBy: 'ركن المدفأة · اللوبي والطابق ٣٢',
    priceEgp: 54000,
    originalPriceEgp: 59500,
    image: proxyImg(STILL_FILES[2], 1200),
    imagePosition: '15% 65%',
    description:
      'مدفأة معمارية خطية تعمل بالوقود الحيوي النظيف مع تحكم عن بُعد ومستشعرات أمان حرارية ألمانية. تضفي وهجاً حقيقياً على الصالونات والشاليهات دون الحاجة لأعمال تكسير.',
    dimensions: 'الطول ١٢٠ سم × العمق ٢٨ سم × الارتفاع ١٦ سم',
    material: 'فولاذ مقاوم للصدأ أسود مطفي · حجر حراري طبيعي',
    leadTime: 'توصيل ومعاينة فنية خلال ٥ أيام عمل',
    inStock: true,
    variants: [
      { id: '120cm', label: 'طول ١٢٠ سم', swatch: '#2D3442', priceDelta: 0 },
      { id: '160cm', label: 'طول ١٦٠ سم (لوبي)', swatch: '#181E29', priceDelta: 12000 },
    ],
  },
  {
    id: 'hp-ring-pendant',
    name: 'مصباح حلقة الصنوبر النحاسي المعلّق',
    subtitle: 'إضاءة دائرية رفيعة تمنح سقف غرفة المعيشة هالة دافئة',
    category: 'lighting',
    categoryLabel: 'الإضاءة المعمارية',
    inspiredBy: 'غرفة معيشة الطابق ٣٢',
    priceEgp: 18600,
    image: proxyImg(STILL_FILES[3], 1200),
    imagePosition: '50% 35%',
    description:
      'تصميم حلقي أحادي فائق النحافة مستوحى مباشرة من جناح الطابق ٣٢ في هالدين بيكس، يوزّع إضاءة ناعمة متجانسة بزاوية ٣٦٠ درجة مع خافت ذكي.',
    dimensions: 'القطر ٨٠ سم × السماكة ٢.٤ سم',
    material: 'ألومنيوم مطلي بالنحاس الدافئ · ناشر ضوء أكريليك أوبال',
    leadTime: 'توصيل خلال ٣ أيام عمل',
    inStock: true,
    variants: [
      { id: 'brass', label: 'نحاس دافئ', swatch: '#C49F61', priceDelta: 0 },
      { id: 'bronze', label: 'برونز ليلي', swatch: '#4B4039', priceDelta: 900 },
    ],
  },
  {
    id: 'hp-terrace-parasol',
    name: 'مظلة تراس القمة من القماش الكريمي وخشب الزان',
    subtitle: 'مقاومة للأشعة فوق البنفسجية والرياح الجبلية والساحلية',
    category: 'fireplace_terrace',
    categoryLabel: 'المدافئ والتراس',
    inspiredBy: 'تراس مسبح الإنفينيتي · السطح',
    priceEgp: 16800,
    image: proxyImg(STILL_FILES[5], 1200),
    imagePosition: '35% 55%',
    description:
      'مظلة خارجية أنيقة مثالية لحمامات السباحة والتراسات المفتوحة، بعمود من خشب الزان المعالج ضد الرطوبة ومظلة أكريليك إسبانية مقاومة للبهتان.',
    dimensions: 'القطر ٣٠٠ سم × الارتفاع ٢٦٠ سم مع قاعدة رخامية ٥٠ كجم',
    material: 'خشب زان بحري معالج · قماش سونبريلا مقاوم للماء والشمس',
    leadTime: 'توصيل خلال ٤ أيام عمل',
    inStock: true,
    variants: [
      { id: 'cream', label: 'كريمي ألبين', swatch: '#EFECE5', priceDelta: 0 },
      { id: 'stone', label: 'حجري رمادي', swatch: '#B6B4AF', priceDelta: 600 },
    ],
  },
  {
    id: 'hp-sheer-curtains',
    name: 'طقم ستائر شيفون بانورامي من الكتان البلجيكي',
    subtitle: 'ترشيح ناعم لأشعة الغروب مع انسيابية معمارية بارتفاع السقف',
    category: 'textiles_scents',
    categoryLabel: 'المنسوجات والعطور',
    inspiredBy: 'بنتهاوس الغروب · الطابق ٤٨',
    priceEgp: 11200,
    image: proxyImg(STILL_FILES[4], 1200),
    imagePosition: '50% 45%',
    description:
      'زوج ستائر فائقة النعومة من مزيج الكتان البلجيكي والشيفون المنسوج بعناية لتسمح بتدفق ضوء الساعة الذهبية مع الحفاظ على الخصوصية الهادئة.',
    dimensions: 'عرض لوحين ٤٠٠ سم × ارتفاع ٣٠٠ سم (قابل للتعديل مجاناً)',
    material: '٦٥٪ كتان بلجيكي طبيعي · ٣٥٪ شيفون حريري مقاوم للتجعد',
    leadTime: 'تفصيل وتوصيل خلال ٤ أيام عمل',
    inStock: true,
    variants: [
      { id: 'snow', label: 'أبيض ثلجي', swatch: '#F5F4F0', priceDelta: 0 },
      { id: 'champagne', label: 'شمبانيا الغروب', swatch: '#E2D4C0', priceDelta: 800 },
    ],
  },
  {
    id: 'hp-potted-pine',
    name: 'شجرة صنوبر قزمية ألبية في أصيص حجري منحوت',
    subtitle: 'لمسة خضراء طبيعية للشرفات والمداخل الفاخرة',
    category: 'fireplace_terrace',
    categoryLabel: 'المدافئ والتراس',
    inspiredBy: 'شرفة الطابق ٣٢ ومظلة الدخول',
    priceEgp: 4850,
    image: proxyImg(STILL_FILES[1], 1200),
    imagePosition: '75% 70%',
    description:
      'شجرة صنوبر طبيعية معالجة لتلائم الأجواء الداخلية والشرفات الظليلة في مصر، مزروعة داخل أصيص ثقيل من الحجر الجيري المنحوت يدوياً مع طبقة حصى نهري.',
    dimensions: 'الارتفاع الإجمالي ١١٥ سم × قطر الأصيص ٤٠ سم',
    material: 'صنوبر حي معمر · أصيص حجر طبيعي مقاوم للعوامل الجوية',
    leadTime: 'توصيل خاص داخل القاهرة والجيزة والإسكندرية خلال ٣ أيام',
    inStock: true,
    variants: [
      { id: 'medium', label: 'ارتفاع ١١٥ سم', swatch: '#4B634E', priceDelta: 0 },
      { id: 'tall', label: 'ارتفاع ١٥٥ سم', swatch: '#324836', priceDelta: 1950 },
    ],
  },
  {
    id: 'hp-canopy-sconce',
    name: 'طقم كشافات مظلة معمارية بضوء دافئ موجه',
    subtitle: '٤ وحدات إضاءة غاطسة من النحاس الداكن للأسقف الخشبية والتراسات',
    category: 'lighting',
    categoryLabel: 'الإضاءة المعمارية',
    inspiredBy: 'مظلة الدخول الخشبية · البرج',
    priceEgp: 9400,
    image: proxyImg(STILL_FILES[0], 1200),
    imagePosition: '50% 48%',
    description:
      'مجموعة من ٤ وحدات إضاءة معمارية غاطسة بمعيار حماية IP65 ضد الأتربة والأمطار، تمنح الأسقف الخشبية والممرات توهجاً فندقياً دافئاً دون وهج مباشر للعين.',
    dimensions: 'طقم ٤ وحدات · القطر ٩ سم × ١٢ وات لكل وحدة',
    material: 'نحاس داكن مقاوم للأكسدة · عدسة مضادة للتوهج',
    leadTime: 'توصيل خلال ٤٨ ساعة',
    inStock: true,
    variants: [
      { id: 'pack4', label: 'طقم ٤ وحدات', swatch: '#6F5841', priceDelta: 0 },
      { id: 'pack8', label: 'طقم ٨ وحدات (توفير ١٠٪)', swatch: '#3C322A', priceDelta: 7500 },
    ],
  },
];

export interface GovernorateOption {
  name: string;
  shippingFee: number;
  eta: string;
}

export const EGYPT_GOVERNORATES: GovernorateOption[] = [
  { name: 'القاهرة', shippingFee: 250, eta: '٢ إلى ٤ أيام عمل' },
  { name: 'الجيزة', shippingFee: 250, eta: '٢ إلى ٤ أيام عمل' },
  { name: 'الإسكندرية', shippingFee: 350, eta: '٣ إلى ٥ أيام عمل' },
  { name: 'الساحل الشمالي / مطروح', shippingFee: 450, eta: '٣ إلى ٥ أيام عمل' },
  { name: 'البحر الأحمر (الجونة / الغردقة)', shippingFee: 500, eta: '٤ إلى ٦ أيام عمل' },
  { name: 'الدقهلية / المنصورة', shippingFee: 350, eta: '٣ إلى ٥ أيام عمل' },
  { name: 'الشرقية / العاشر من رمضان', shippingFee: 300, eta: '٣ إلى ٤ أيام عمل' },
  { name: 'القليوبية', shippingFee: 280, eta: '٢ إلى ٤ أيام عمل' },
  { name: 'الغربية / طنطا', shippingFee: 350, eta: '٣ إلى ٥ أيام عمل' },
  { name: 'بورسعيد / الإسماعيلية / السويس', shippingFee: 380, eta: '٣ إلى ٥ أيام عمل' },
  { name: 'أسيوط / المنيا / صعيد مصر', shippingFee: 480, eta: '٤ إلى ٦ أيام عمل' },
];

export type PaymentMethodId =
  | 'vodafone_cash'
  | 'instapay'
  | 'fawry'
  | 'card'
  | 'valu'
  | 'cod';

export interface PaymentMethodDef {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  badge: string;
  fee: number;
}

export const PAYMENT_METHODS: PaymentMethodDef[] = [
  {
    id: 'instapay',
    title: 'إنستا باي (InstaPay)',
    subtitle: 'تحويل لحظي مباشر بالجنيه المصري من أي حساب بنكي أو محفظة',
    badge: 'بدون رسوم · تأكيد فوري',
    fee: 0,
  },
  {
    id: 'vodafone_cash',
    title: 'فودافون كاش والمحافظ الإلكترونية',
    subtitle: 'يدعم فودافون كاش، أورانج كاش، اتصالات كاش و WE Pay',
    badge: 'محافظ مصرية',
    fee: 0,
  },
  {
    id: 'card',
    title: 'بطاقة بنكية (ميزة / فيزا / ماستركارد)',
    subtitle: 'دفع آمن ومشفّر بالبطاقات المحلية والدولية بالجنيه المصري',
    badge: 'ميزة · Visa · Mastercard',
    fee: 0,
  },
  {
    id: 'fawry',
    title: 'فوري (Fawry Pay)',
    subtitle: 'احصل على كود دفع فوري صالح ٤٨ ساعة في أكثر من ٣٠٠ ألف منفذ أو myFawry',
    badge: 'كود دفع مرجعي',
    fee: 0,
  },
  {
    id: 'valu',
    title: 'تقسيط فاليو (ValU)',
    subtitle: 'قسّط مشترياتك على ٦ أو ١٢ أو ١٨ أو ٢٤ شهراً بالجنيه المصري',
    badge: '٠٪ فائدة حتى ١٢ شهر',
    fee: 0,
  },
  {
    id: 'cod',
    title: 'الدفع عند الاستلام',
    subtitle: 'ادفع نقداً أو ببطاقة ميزة لمندوب التوصيل بعد معاينة الطلب',
    badge: 'رسوم تحصيل ٥٠ ج.م',
    fee: 50,
  },
];

export const FREE_SHIPPING_THRESHOLD = 15000;

export function formatEGP(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ج.م`;
}
