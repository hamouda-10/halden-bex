export const CDN =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

export const IMG_AR = 2688 / 1520;
export const T_END = 10;

export function proxyImg(file: string, width = 2400): string {
  const full = CDN + file;
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(full)}&w=${width}&q=85`;
}

export const STILL_FILES = [
  'hf_20261213_152412_901ef06a-c597-4535-8085-8ac8a08beb68.png',
  'hf_20261213_152503_26bcfbd7-42a8-4f87-86dd-382db13582c7.png',
  'hf_20261213_152602_97a67783-cae7-4c36-b3ae-458e4c6949a0.png',
  'hf_20261213_152505_d2b56638-548d-4a55-8c4b-aac2d9bdf57e.png',
  'hf_20261213_155001_c4056915-14ea-4636-9e7e-05c4fbf296a9.png',
  'hf_20261213_152652_cbe78d90-364b-4c1e-869a-817819435823.png',
  'hf_20261213_152510_24a549a4-c8ef-4000-88b8-059e24f5d0ed.png',
] as const;

export const STILLS = STILL_FILES.map((f) => proxyImg(f, 2400));

export const CLIP_URLS = [
  CDN + 'hf_20261213_161927_b2a810dd-1463-4edd-bed7-b5499cc5327b.mp4',
  CDN + 'hf_20261213_161930_d5746f74-e791-4735-910d-44fa2992512e.mp4',
  CDN + 'hf_20261213_161933_f4aacb64-d042-490f-bf60-94f1864eed2a.mp4',
  CDN + 'hf_20261213_161937_40a0f2b6-9401-430f-86c1-5dffd58d9c66.mp4',
  CDN + 'hf_20261213_161940_0dd76633-2a94-49d9-abfc-fe0b5823d9f6.mp4',
] as const;

export const CLIP_SPANS: [number, number][] = [
  [1.2, 2.3],
  [2.45, 3.7],
  [4.3, 5.75],
  [6.45, 7.5],
  [8.0, 8.7],
];

// [t, opacity, scale, panX, panY]
export type LayerKey = [number, number, number, number, number];

export const LAYER_KEYS: LayerKey[][] = [
  [
    [0, 1, 1, 0, 0],
    [1.2, 1, 1.0, 0, 0],
    [1.8, 1, 1.38, 0, -0.19],
    [2.05, 0, 1.5, 0, -0.25],
  ],
  [
    [1.7, 0, 1.22, 0, 0.1],
    [2.05, 1, 1.1, 0, -0.02],
    [2.6, 1, 1.3, 0, -0.066],
    [3.2, 1, 1.8, 0, -0.4],
    [3.45, 0, 2.1, 0, -0.46],
  ],
  [
    [3.15, 0, 1.0, 0, 0],
    [3.45, 1, 1.03, 0, 0],
    [4.3, 1, 1.12, 0, 0],
    [4.68, 0, 1.45, 0, 0.22],
  ],
  [
    [4.45, 0, 1.4, 0, -0.2],
    [4.78, 1, 1.3, 0, -0.15],
    [5.9, 1, 1.04, 0, 0],
    [6.6, 1, 1.08, 0, 0],
    [7.0, 0, 1.12, 0, 0],
  ],
  [
    [6.45, 0, 1.06, 0, 0],
    [7.0, 1, 1.08, 0, 0],
    [8.0, 1, 1.14, 0, 0],
    [8.5, 0, 1.45, 0, 0.22],
  ],
  [
    [8.2, 0, 1.45, 0, -0.22],
    [8.55, 1, 1.25, 0, -0.12],
    [9.0, 1, 1.05, 0, 0],
    [9.3, 0, 1.06, 0, 0],
  ],
  [
    [9.0, 0, 1.1, 0, 0],
    [9.3, 1, 1.05, 0, 0],
    [10, 1, 1.0, 0, 0],
  ],
];

export interface SceneTagDef {
  id: string;
  label: string;
  k: number;
  u: number;
  v: number;
  inT: number;
  outT: number;
  productId?: string;
}

export const SCENE_TAGS: SceneTagDef[] = [
  {
    id: 'arrival',
    label: 'وصول خاص',
    k: 1,
    u: 0.305,
    v: 0.7,
    inT: 2.15,
    outT: 2.62,
    productId: 'hp-pine-diffuser',
  },
  {
    id: 'ski-valet',
    label: 'خدمة التزلج ٢٤/٧',
    k: 1,
    u: 0.74,
    v: 0.66,
    inT: 2.25,
    outT: 2.62,
    productId: 'hp-potted-pine',
  },
  {
    id: 'fireside',
    label: 'ركن المدفأة',
    k: 2,
    u: 0.14,
    v: 0.62,
    inT: 3.72,
    outT: 4.32,
    productId: 'hp-linear-fireplace',
  },
  {
    id: 'concierge',
    label: 'الاستقبال الفندقي',
    k: 2,
    u: 0.5,
    v: 0.62,
    inT: 3.86,
    outT: 4.32,
    productId: 'hp-brass-chandelier',
  },
  {
    id: 'lounge',
    label: 'ردهة السكان',
    k: 2,
    u: 0.85,
    v: 0.7,
    inT: 4.0,
    outT: 4.32,
    productId: 'hp-cream-sofa',
  },
  {
    id: 'res32',
    label: '٣٢ · إقامة فاخرة',
    k: 3,
    u: 0.55,
    v: 0.42,
    inT: 5.8,
    outT: 6.45,
    productId: 'hp-ring-pendant',
  },
  {
    id: 'panoramic',
    label: 'بنتهاوس بانورامي',
    k: 4,
    u: 0.55,
    v: 0.4,
    inT: 7.52,
    outT: 8.0,
    productId: 'hp-sheer-curtains',
  },
  {
    id: 'pool',
    label: 'مسبح إنفينيتي',
    k: 5,
    u: 0.38,
    v: 0.8,
    inT: 8.72,
    outT: 9.02,
    productId: 'hp-terrace-parasol',
  },
  {
    id: 'dining',
    label: 'مطعم القمة الخاص',
    k: 5,
    u: 0.84,
    v: 0.62,
    inT: 8.8,
    outT: 9.02,
    productId: 'hp-travertine-table',
  },
];

export const FLOOR_CHAPTERS = [
  { id: 'hero', label: 'البرج عند الغسق', floor: 'المدخل', t: 0 },
  { id: 'entrance', label: 'مظلة الوصول الخاص', floor: 'الأرضي', t: 2.35 },
  { id: 'lobby', label: 'اللوبي ذو السقف المتموج', floor: 'الردهة', t: 3.95 },
  { id: 'level32', label: 'إقامة الطابق ٣٢', floor: 'الطابق ٣٢', t: 6.1 },
  { id: 'level48', label: 'بنتهاوس الغروب ٤٨', floor: 'الطابق ٤٨', t: 7.75 },
  { id: 'rooftop', label: 'مسبح القمة اللامتناهي', floor: 'السطح', t: 8.85 },
  { id: 'finale', label: 'إطلالة الليل والختام', floor: 'القمة', t: 9.8 },
];
