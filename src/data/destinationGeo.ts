import type { DestinationRegion } from '../types/travel.ts';
import { INTERNATIONAL_AIRPORTS } from './airports.ts';

export interface DestinationPointOfInterest {
  name: string;
  kind: 'landmark' | 'airport' | 'hub';
  coordinates: [number, number]; // [lng, lat]
  note: string;
  code?: string;
}

export interface DestinationGeoMeta {
  slug: string;
  mapCountryName: string | null;
  coordinates: [number, number]; // [lng, lat]
  pois: DestinationPointOfInterest[];
}

export interface FeaturedTravelRoute {
  id: string;
  name: string;
  region: 'all' | DestinationRegion;
  corridorSummary: string;
  flightDurationEstimate: string;
  color: string;
  stops: {
    label: string;
    code: string;
    slug?: string;
    coordinates: [number, number];
  }[];
}

export interface GlobalAirportPoint {
  code: string;
  city: string;
  country: string;
  airportName: string;
  region: string;
  coordinates: [number, number]; // [lng, lat]
  destinationSlug?: string;
}

export const AIRPORT_COORDINATES: Record<string, [number, number]> = {
  // Middle East & Africa Departure Hubs
  DXB: [55.3644, 25.2532],
  AUH: [54.6511, 24.433],
  DOH: [51.6138, 25.2609],
  JED: [39.1565, 21.6796],
  MED: [39.7051, 24.5534],
  RUH: [46.6988, 24.9576],
  BAH: [50.6336, 26.2708],
  KWI: [47.9689, 29.2266],
  MCT: [58.2844, 23.5933],
  ADD: [38.7993, 8.9779],
  // South Asia
  KHI: [67.1608, 24.9065],
  LHE: [74.4036, 31.5216],
  ISB: [72.8516, 33.5607],
  DAC: [90.3978, 23.8433],
  CGP: [91.8133, 22.2496],
  DEL: [77.1005, 28.5562],
  BOM: [72.8679, 19.0896],
  CMB: [79.8841, 7.1808],
  KTM: [85.3591, 27.6966],
  MLE: [73.5291, 4.1918],
  // Southeast Asia
  KUL: [101.7099, 2.7456],
  PEN: [100.2769, 5.2971],
  LGK: [99.7287, 6.3297],
  BKK: [100.7501, 13.69],
  HKT: [98.3169, 8.1132],
  CNX: [98.9626, 18.7668],
  SIN: [103.9915, 1.3644],
  CGK: [106.6559, -6.1256],
  DPS: [115.1672, -8.7482],
  SGN: [106.6519, 10.8188],
  HAN: [105.8072, 21.2212],
  DAD: [108.1994, 16.0439],
  PNH: [104.8441, 11.5466],
  SAI: [104.2233, 13.3688],
  MNL: [121.0196, 14.5086],
  CEB: [123.9794, 10.3075],
  // East Asia
  HKG: [113.9185, 22.308],
  NRT: [140.3929, 35.772],
  HND: [139.7798, 35.5494],
  KIX: [135.2441, 34.4347],
  ICN: [126.4407, 37.4602],
  PEK: [116.5846, 40.0801],
  PVG: [121.8083, 31.1443],
  CAN: [113.2988, 23.3924],
  // Europe & Eurasia
  LHR: [-0.4543, 51.47],
  LGW: [-0.1821, 51.1537],
  MAN: [-2.275, 53.3537],
  CDG: [2.5479, 49.0097],
  NCE: [7.2159, 43.6584],
  LYS: [5.0811, 45.7256],
  FRA: [8.5622, 50.0379],
  MUC: [11.7861, 48.3538],
  BER: [13.5033, 52.3667],
  FCO: [12.2389, 41.8003],
  MXP: [8.7231, 45.6301],
  VCE: [12.3519, 45.5053],
  MAD: [-3.5676, 40.4983],
  BCN: [2.0833, 41.2974],
  AGP: [-4.4991, 36.6749],
  AMS: [4.7683, 52.3105],
  ZRH: [8.5555, 47.4647],
  GVA: [6.1092, 46.2381],
  ATH: [23.9445, 37.9364],
  JTR: [25.4793, 36.3992],
  HER: [25.1803, 35.3397],
  LIS: [-9.1359, 38.7742],
  OPO: [-8.6814, 41.2481],
  VIE: [16.5697, 48.1103],
  SZG: [13.0043, 47.7933],
  BRU: [4.4844, 50.9014],
  ARN: [17.9186, 59.6519],
  GOT: [12.2798, 57.6628],
  OSL: [11.1004, 60.1939],
  BGO: [5.2181, 60.2934],
  TOS: [18.9189, 69.6833],
  CPH: [12.6508, 55.618],
  HEL: [24.9633, 60.3172],
  RVN: [25.8304, 66.5648],
  PRG: [14.26, 50.1008],
  WAW: [20.9671, 52.1657],
  KRK: [19.7848, 50.0777],
  IST: [28.7519, 41.2753],
  SAW: [29.3092, 40.8986],
  ASR: [35.4954, 38.7704],
  AYT: [30.8005, 36.8987],
  GYD: [50.0467, 40.4675],
  // North America
  JFK: [-73.7781, 40.6413],
  LAX: [-118.4085, 33.9416],
  ORD: [-87.9073, 41.9742],
  IAD: [-77.4565, 38.9531],
  YYZ: [-79.6248, 43.6777],
  YVR: [-123.1815, 49.1967],
  YUL: [-73.7408, 45.4706],
  // Oceania
  SYD: [151.1772, -33.9461],
  MEL: [144.8433, -37.6733],
  BNE: [153.1175, -27.3842],
  AKL: [174.7917, -37.0082],
  CHC: [172.5322, -43.4894],
  ZQN: [168.7392, -45.0211],
  // Africa
  CMN: [-7.5898, 33.3675],
  RAK: [-8.0363, 31.6069],
  CAI: [31.4056, 30.1219],
  SSH: [34.395, 27.9773],
  JNB: [28.246, -26.1392],
  CPT: [18.6021, -33.9715],
  NBO: [36.9278, -1.3192],
  MBA: [39.5943, -4.0348],
  HRE: [31.0928, -17.9318],
  VFA: [25.839, -18.0959],
};

const AIRPORT_TO_DESTINATION_SLUG: Record<string, string> = {
  KUL: 'malaysia', PEN: 'malaysia', LGK: 'malaysia',
  BKK: 'thailand', HKT: 'thailand', CNX: 'thailand',
  DPS: 'indonesia', CGK: 'indonesia',
  SIN: 'singapore',
  CMB: 'sri-lanka',
  KTM: 'nepal',
  DAC: 'bangladesh', CGP: 'bangladesh',
  HKG: 'hong-kong',
  HND: 'japan', NRT: 'japan', KIX: 'japan',
  ICN: 'south-korea',
  PEK: 'china', PVG: 'china', CAN: 'china',
  HAN: 'vietnam', SGN: 'vietnam', DAD: 'vietnam',
  SAI: 'cambodia', PNH: 'cambodia',
  MNL: 'philippines', CEB: 'philippines',
  MLE: 'maldives',
  LHR: 'uk-visa', LGW: 'uk-visa', MAN: 'uk-visa',
  JFK: 'usa-visa', IAD: 'usa-visa', ORD: 'usa-visa', LAX: 'usa-visa',
  YYZ: 'canada-visa', YVR: 'canada-visa', YUL: 'canada-visa',
  SYD: 'australia-visa', MEL: 'australia-visa', BNE: 'australia-visa',
  AKL: 'new-zealand-visa', CHC: 'new-zealand-visa', ZQN: 'new-zealand-visa',
  CDG: 'france-visa', NCE: 'france-visa', LYS: 'france-visa',
  FRA: 'germany-visa', MUC: 'germany-visa', BER: 'germany-visa',
  FCO: 'italy-visa', MXP: 'italy-visa', VCE: 'italy-visa',
  MAD: 'spain-visa', BCN: 'spain-visa', AGP: 'spain-visa',
  AMS: 'netherlands-visa',
  ZRH: 'switzerland-visa', GVA: 'switzerland-visa',
  ATH: 'greece-visa', JTR: 'greece-visa', HER: 'greece-visa',
  LIS: 'portugal-visa', OPO: 'portugal-visa',
  VIE: 'austria-visa', SZG: 'austria-visa',
  BRU: 'belgium-visa',
  ARN: 'sweden-visa', GOT: 'sweden-visa',
  OSL: 'norway-visa', BGO: 'norway-visa', TOS: 'norway-visa',
  CPH: 'denmark-visa',
  HEL: 'finland-visa', RVN: 'finland-visa',
  PRG: 'czech-republic-visa',
  WAW: 'poland-visa', KRK: 'poland-visa',
  IST: 'turkey-visa', SAW: 'turkey-visa', ASR: 'turkey-visa', AYT: 'turkey-visa',
  GYD: 'azerbaijan-visa',
  BAH: 'bahrain-visa',
  CMN: 'morocco-visa', RAK: 'morocco-visa',
  CAI: 'egypt-visa', SSH: 'egypt-visa',
  CPT: 'south-africa-visa', JNB: 'south-africa-visa',
  NBO: 'kenya-visa', MBA: 'kenya-visa',
  VFA: 'zimbabwe-visa', HRE: 'zimbabwe-visa',
};

export const GLOBAL_AIRPORT_MARKERS: GlobalAirportPoint[] = INTERNATIONAL_AIRPORTS.map((ap) => ({
  code: ap.code,
  city: ap.city,
  country: ap.country,
  airportName: ap.airportName,
  region: ap.region,
  coordinates: AIRPORT_COORDINATES[ap.code] ?? [0, 0],
  destinationSlug: AIRPORT_TO_DESTINATION_SLUG[ap.code],
})).filter((ap) => AIRPORT_COORDINATES[ap.code] !== undefined);

export const DESTINATION_GEO_MAP: Record<string, DestinationGeoMeta> = {
  malaysia: {
    slug: 'malaysia',
    mapCountryName: 'Malaysia',
    coordinates: [101.6869, 3.139],
    pois: [
      { name: 'Petronas Twin Towers & KLCC', kind: 'landmark', coordinates: [101.7116, 3.1579], note: 'Kuala Lumpur architectural centerpiece' },
      { name: 'Langkawi SkyCab & Geoforest', kind: 'landmark', coordinates: [99.6716, 6.3709], note: 'West coast island cable car & archipelago' },
      { name: 'Kuala Lumpur Intl (KUL)', kind: 'airport', code: 'KUL', coordinates: AIRPORT_COORDINATES.KUL, note: 'Primary international arrival gateway' },
      { name: 'Penang Intl (PEN)', kind: 'airport', code: 'PEN', coordinates: AIRPORT_COORDINATES.PEN, note: 'George Town & northern peninsula hub' },
      { name: 'Langkawi Intl (LGK)', kind: 'airport', code: 'LGK', coordinates: AIRPORT_COORDINATES.LGK, note: 'Island resort arrival airport' },
    ],
  },
  thailand: {
    slug: 'thailand',
    mapCountryName: 'Thailand',
    coordinates: [100.5018, 13.7563],
    pois: [
      { name: 'Wat Arun & Grand Palace', kind: 'landmark', coordinates: [100.4889, 13.7437], note: 'Historic Chao Phraya riverside sanctuary' },
      { name: 'Phuket Phang Nga Bay', kind: 'landmark', coordinates: [98.3923, 7.8804], note: 'Andaman Sea limestone islands' },
      { name: 'Suvarnabhumi Intl (BKK)', kind: 'airport', code: 'BKK', coordinates: AIRPORT_COORDINATES.BKK, note: 'Main international Bangkok hub' },
      { name: 'Phuket Intl (HKT)', kind: 'airport', code: 'HKT', coordinates: AIRPORT_COORDINATES.HKT, note: 'Southern Andaman beach gateway' },
      { name: 'Chiang Mai Intl (CNX)', kind: 'airport', code: 'CNX', coordinates: AIRPORT_COORDINATES.CNX, note: 'Northern highland cultural gateway' },
    ],
  },
  indonesia: {
    slug: 'indonesia',
    mapCountryName: 'Indonesia',
    coordinates: [115.1889, -8.4095],
    pois: [
      { name: 'Tanah Lot & Uluwatu Cliffs', kind: 'landmark', coordinates: [115.0868, -8.6212], note: 'Iconic Balinese oceanfront temples' },
      { name: 'Jakarta Monas & Old Batavia', kind: 'landmark', coordinates: [106.8272, -6.1754], note: 'Capital civic square & heritage port' },
      { name: 'Ngurah Rai Intl (DPS)', kind: 'airport', code: 'DPS', coordinates: AIRPORT_COORDINATES.DPS, note: 'Bali international leisure gateway' },
      { name: 'Soekarno-Hatta Intl (CGK)', kind: 'airport', code: 'CGK', coordinates: AIRPORT_COORDINATES.CGK, note: 'Jakarta international business hub' },
    ],
  },
  singapore: {
    slug: 'singapore',
    mapCountryName: null,
    coordinates: [103.8198, 1.3521],
    pois: [
      { name: 'Marina Bay & Supertree Grove', kind: 'landmark', coordinates: [103.8636, 1.2816], note: 'Waterfront botanical conservatory' },
      { name: 'Sentosa Island Resort Coast', kind: 'landmark', coordinates: [103.828, 1.2494], note: 'Family attractions & beaches' },
      { name: 'Changi Airport (SIN)', kind: 'airport', code: 'SIN', coordinates: AIRPORT_COORDINATES.SIN, note: 'Global transit & Asia-Pacific hub' },
    ],
  },
  'sri-lanka': {
    slug: 'sri-lanka',
    mapCountryName: 'Sri Lanka',
    coordinates: [79.8612, 6.9271],
    pois: [
      { name: 'Sigiriya Lion Rock Fortress', kind: 'landmark', coordinates: [80.7603, 7.957], note: 'UNESCO 5th-century rock citadel' },
      { name: 'Galle Fort Coastline', kind: 'landmark', coordinates: [80.217, 6.0267], note: 'Southern colonial sea bastion' },
      { name: 'Bandaranaike Intl (CMB)', kind: 'airport', code: 'CMB', coordinates: AIRPORT_COORDINATES.CMB, note: 'Colombo international airport' },
    ],
  },
  nepal: {
    slug: 'nepal',
    mapCountryName: 'Nepal',
    coordinates: [85.324, 27.7172],
    pois: [
      { name: 'Boudhanath & Kathmandu Valley', kind: 'landmark', coordinates: [85.362, 27.7215], note: 'Himalayan spiritual heritage' },
      { name: 'Pokhara Phewa Lake', kind: 'landmark', coordinates: [83.9565, 28.2096], note: 'Gateway to Annapurna treks' },
      { name: 'Tribhuvan Intl (KTM)', kind: 'airport', code: 'KTM', coordinates: AIRPORT_COORDINATES.KTM, note: 'Kathmandu international gateway' },
    ],
  },
  bangladesh: {
    slug: 'bangladesh',
    mapCountryName: 'Bangladesh',
    coordinates: [90.4125, 23.8103],
    pois: [
      { name: 'Jatiya Sangsad & Lalbagh Fort', kind: 'landmark', coordinates: [90.3785, 23.7625], note: 'Dhaka architectural landmarks' },
      { name: 'Cox’s Bazar & Sylhet Tea Hills', kind: 'landmark', coordinates: [91.9817, 21.4272], note: 'Coastal & tea-valley retreats' },
      { name: 'Hazrat Shahjalal Intl (DAC)', kind: 'airport', code: 'DAC', coordinates: AIRPORT_COORDINATES.DAC, note: 'Dhaka international hub' },
      { name: 'Shah Amanat Intl (CGP)', kind: 'airport', code: 'CGP', coordinates: AIRPORT_COORDINATES.CGP, note: 'Chattogram coastal international gateway' },
    ],
  },
  'hong-kong': {
    slug: 'hong-kong',
    mapCountryName: null,
    coordinates: [114.1694, 22.3193],
    pois: [
      { name: 'Victoria Peak & Harbour', kind: 'landmark', coordinates: [114.1455, 22.2759], note: 'Panoramic skyline & Star Ferry' },
      { name: 'Tian Tan Big Buddha, Lantau', kind: 'landmark', coordinates: [113.905, 22.254], note: 'Ngong Ping alpine cable car' },
      { name: 'Hong Kong Intl (HKG)', kind: 'airport', code: 'HKG', coordinates: AIRPORT_COORDINATES.HKG, note: 'Major East Asia aviation hub' },
    ],
  },
  japan: {
    slug: 'japan',
    mapCountryName: 'Japan',
    coordinates: [139.6917, 35.6895],
    pois: [
      { name: 'Mount Fuji & Chureito Pagoda', kind: 'landmark', coordinates: [138.8014, 35.5011], note: 'Iconic Fuji Five Lakes vista' },
      { name: 'Kyoto Historic Temples', kind: 'landmark', coordinates: [135.7681, 35.0116], note: 'Fushimi Inari & Arashiyama' },
      { name: 'Tokyo Haneda Intl (HND)', kind: 'airport', code: 'HND', coordinates: AIRPORT_COORDINATES.HND, note: 'Central Tokyo international hub' },
      { name: 'Tokyo Narita Intl (NRT)', kind: 'airport', code: 'NRT', coordinates: AIRPORT_COORDINATES.NRT, note: 'Long-haul eastern Tokyo gateway' },
      { name: 'Osaka Kansai Intl (KIX)', kind: 'airport', code: 'KIX', coordinates: AIRPORT_COORDINATES.KIX, note: 'Kyoto & Osaka offshore hub' },
    ],
  },
  'south-korea': {
    slug: 'south-korea',
    mapCountryName: 'South Korea',
    coordinates: [126.978, 37.5665],
    pois: [
      { name: 'Gyeongbokgung & N Seoul Tower', kind: 'landmark', coordinates: [126.977, 37.5796], note: 'Royal palace & skyline ridge' },
      { name: 'Busan Haeundae Coast', kind: 'landmark', coordinates: [129.1586, 35.1587], note: 'High-speed KTX coastal terminus' },
      { name: 'Incheon Intl (ICN)', kind: 'airport', code: 'ICN', coordinates: AIRPORT_COORDINATES.ICN, note: 'Seoul global aviation gateway' },
    ],
  },
  china: {
    slug: 'china',
    mapCountryName: 'China',
    coordinates: [116.4074, 39.9042],
    pois: [
      { name: 'Great Wall & Forbidden City', kind: 'landmark', coordinates: [116.3972, 39.9163], note: 'Imperial Beijing landmarks' },
      { name: 'Shanghai Bund Skyline', kind: 'landmark', coordinates: [121.4903, 31.2335], note: 'Huangpu riverfront commerce hub' },
      { name: 'Beijing Capital Intl (PEK)', kind: 'airport', code: 'PEK', coordinates: AIRPORT_COORDINATES.PEK, note: 'Northern China gateway' },
      { name: 'Shanghai Pudong Intl (PVG)', kind: 'airport', code: 'PVG', coordinates: AIRPORT_COORDINATES.PVG, note: 'Eastern China financial hub' },
      { name: 'Guangzhou Baiyun Intl (CAN)', kind: 'airport', code: 'CAN', coordinates: AIRPORT_COORDINATES.CAN, note: 'Canton Fair & southern trade gateway' },
    ],
  },
  vietnam: {
    slug: 'vietnam',
    mapCountryName: 'Vietnam',
    coordinates: [105.8342, 21.0278],
    pois: [
      { name: 'Ha Long Bay Limestone Karsts', kind: 'landmark', coordinates: [107.08, 20.9101], note: 'UNESCO emerald bay cruises' },
      { name: 'Hoi An Lantern Old Town', kind: 'landmark', coordinates: [108.338, 15.8801], note: 'Central coast heritage quarter' },
      { name: 'Noi Bai Intl (HAN)', kind: 'airport', code: 'HAN', coordinates: AIRPORT_COORDINATES.HAN, note: 'Hanoi international gateway' },
      { name: 'Tan Son Nhat Intl (SGN)', kind: 'airport', code: 'SGN', coordinates: AIRPORT_COORDINATES.SGN, note: 'Ho Chi Minh City southern hub' },
      { name: 'Da Nang Intl (DAD)', kind: 'airport', code: 'DAD', coordinates: AIRPORT_COORDINATES.DAD, note: 'Central coast & Hoi An gateway' },
    ],
  },
  cambodia: {
    slug: 'cambodia',
    mapCountryName: 'Cambodia',
    coordinates: [104.9282, 11.5564],
    pois: [
      { name: 'Angkor Wat Temple Complex', kind: 'landmark', coordinates: [103.867, 13.4125], note: 'Siem Reap UNESCO monument' },
      { name: 'Phnom Penh Royal Palace', kind: 'landmark', coordinates: [104.9313, 11.5639], note: 'Mekong riverfront capital' },
      { name: 'Siem Reap Angkor Intl (SAI)', kind: 'airport', code: 'SAI', coordinates: AIRPORT_COORDINATES.SAI, note: 'Gateway to Angkor temples' },
      { name: 'Phnom Penh Intl (PNH)', kind: 'airport', code: 'PNH', coordinates: AIRPORT_COORDINATES.PNH, note: 'Capital international airport' },
    ],
  },
  philippines: {
    slug: 'philippines',
    mapCountryName: 'Philippines',
    coordinates: [120.9842, 14.5995],
    pois: [
      { name: 'El Nido & Palawan Lagoons', kind: 'landmark', coordinates: [119.4063, 11.1955], note: 'Limestone cliffs & turquoise bays' },
      { name: 'Intramuros Manila', kind: 'landmark', coordinates: [120.9747, 14.5896], note: 'Walled historic bayfront quarter' },
      { name: 'Ninoy Aquino Intl (MNL)', kind: 'airport', code: 'MNL', coordinates: AIRPORT_COORDINATES.MNL, note: 'Manila international hub' },
      { name: 'Mactan–Cebu Intl (CEB)', kind: 'airport', code: 'CEB', coordinates: AIRPORT_COORDINATES.CEB, note: 'Visayas island resort hub' },
    ],
  },
  maldives: {
    slug: 'maldives',
    mapCountryName: null,
    coordinates: [73.5093, 4.1755],
    pois: [
      { name: 'North & South Malé Atolls', kind: 'landmark', coordinates: [73.52, 4.28], note: 'Overwater resort coral reefs' },
      { name: 'Baa Atoll Biosphere Reserve', kind: 'landmark', coordinates: [73.0, 5.1], note: 'Seaplane marine sanctuary' },
      { name: 'Velana Intl (MLE)', kind: 'airport', code: 'MLE', coordinates: AIRPORT_COORDINATES.MLE, note: 'Malé seaplane & speedboat hub' },
    ],
  },
  'uk-visa': {
    slug: 'uk-visa',
    mapCountryName: 'United Kingdom',
    coordinates: [-0.1276, 51.5072],
    pois: [
      { name: 'Tower Bridge & Westminster', kind: 'landmark', coordinates: [-0.0754, 51.5055], note: 'Central London Thames landmarks' },
      { name: 'Edinburgh Royal Mile', kind: 'landmark', coordinates: [-3.1883, 55.9533], note: 'Scottish historic capital' },
      { name: 'London Heathrow (LHR)', kind: 'airport', code: 'LHR', coordinates: AIRPORT_COORDINATES.LHR, note: 'Europe’s premier transatlantic hub' },
      { name: 'London Gatwick (LGW)', kind: 'airport', code: 'LGW', coordinates: AIRPORT_COORDINATES.LGW, note: 'South London international gateway' },
      { name: 'Manchester Airport (MAN)', kind: 'airport', code: 'MAN', coordinates: AIRPORT_COORDINATES.MAN, note: 'Northern England international hub' },
    ],
  },
  'usa-visa': {
    slug: 'usa-visa',
    mapCountryName: 'United States of America',
    coordinates: [-74.006, 40.7128],
    pois: [
      { name: 'Manhattan & Brooklyn Bridge', kind: 'landmark', coordinates: [-73.9969, 40.7061], note: 'East Coast business & cultural hub' },
      { name: 'National Mall, Washington D.C.', kind: 'landmark', coordinates: [-77.0369, 38.8895], note: 'Capital monuments & museums' },
      { name: 'John F. Kennedy Intl (JFK)', kind: 'airport', code: 'JFK', coordinates: AIRPORT_COORDINATES.JFK, note: 'Primary transatlantic New York gateway' },
      { name: 'Washington Dulles Intl (IAD)', kind: 'airport', code: 'IAD', coordinates: AIRPORT_COORDINATES.IAD, note: 'U.S. Capital international hub' },
      { name: "Chicago O'Hare Intl (ORD)", kind: 'airport', code: 'ORD', coordinates: AIRPORT_COORDINATES.ORD, note: 'Midwest connecting aviation hub' },
      { name: 'Los Angeles Intl (LAX)', kind: 'airport', code: 'LAX', coordinates: AIRPORT_COORDINATES.LAX, note: 'West Coast Pacific gateway' },
    ],
  },
  'canada-visa': {
    slug: 'canada-visa',
    mapCountryName: 'Canada',
    coordinates: [-79.3832, 43.6532],
    pois: [
      { name: 'Moraine Lake & Banff Rockies', kind: 'landmark', coordinates: [-116.186, 51.3217], note: 'Turquoise alpine national park' },
      { name: 'CN Tower & Toronto Harbour', kind: 'landmark', coordinates: [-79.3871, 43.6426], note: 'Ontario financial & transit hub' },
      { name: 'Toronto Pearson Intl (YYZ)', kind: 'airport', code: 'YYZ', coordinates: AIRPORT_COORDINATES.YYZ, note: 'Primary Canadian international gateway' },
      { name: 'Vancouver Intl (YVR)', kind: 'airport', code: 'YVR', coordinates: AIRPORT_COORDINATES.YVR, note: 'Pacific coast & Rockies gateway' },
      { name: 'Montréal–Trudeau Intl (YUL)', kind: 'airport', code: 'YUL', coordinates: AIRPORT_COORDINATES.YUL, note: 'Quebec transatlantic hub' },
    ],
  },
  'australia-visa': {
    slug: 'australia-visa',
    mapCountryName: 'Australia',
    coordinates: [151.2093, -33.8688],
    pois: [
      { name: 'Sydney Opera House & Harbour', kind: 'landmark', coordinates: [151.2153, -33.8568], note: 'Iconic harbourfront architecture' },
      { name: 'Great Ocean Road & Melbourne', kind: 'landmark', coordinates: [144.9631, -37.8136], note: 'Southern cultural & coastal corridor' },
      { name: 'Sydney Kingsford Smith (SYD)', kind: 'airport', code: 'SYD', coordinates: AIRPORT_COORDINATES.SYD, note: 'Australia’s largest international hub' },
      { name: 'Melbourne Airport (MEL)', kind: 'airport', code: 'MEL', coordinates: AIRPORT_COORDINATES.MEL, note: 'Victoria 24-hour international gateway' },
      { name: 'Brisbane Airport (BNE)', kind: 'airport', code: 'BNE', coordinates: AIRPORT_COORDINATES.BNE, note: 'Queensland & Gold Coast gateway' },
    ],
  },
  'new-zealand-visa': {
    slug: 'new-zealand-visa',
    mapCountryName: 'New Zealand',
    coordinates: [174.7633, -36.8485],
    pois: [
      { name: 'Milford Sound & Mitre Peak', kind: 'landmark', coordinates: [167.925, -44.6717], note: 'South Island Fiordland marvel' },
      { name: 'Queenstown Alpine Basin', kind: 'landmark', coordinates: [168.6626, -45.0312], note: 'Lake Wakatipu adventure hub' },
      { name: 'Auckland Intl (AKL)', kind: 'airport', code: 'AKL', coordinates: AIRPORT_COORDINATES.AKL, note: 'Main North Island international arrival' },
      { name: 'Christchurch Airport (CHC)', kind: 'airport', code: 'CHC', coordinates: AIRPORT_COORDINATES.CHC, note: 'South Island Canterbury gateway' },
      { name: 'Queenstown Airport (ZQN)', kind: 'airport', code: 'ZQN', coordinates: AIRPORT_COORDINATES.ZQN, note: 'Southern Alps alpine arrival' },
    ],
  },
  'france-visa': {
    slug: 'france-visa',
    mapCountryName: 'France',
    coordinates: [2.3522, 48.8566],
    pois: [
      { name: 'Eiffel Tower & Seine Bridges', kind: 'landmark', coordinates: [2.2945, 48.8584], note: 'Iconic Parisian riverfront landmarks' },
      { name: 'Nice Côte d’Azur Promenade', kind: 'landmark', coordinates: [7.262, 43.695], note: 'French Riviera Mediterranean coast' },
      { name: 'Paris Charles de Gaulle (CDG)', kind: 'airport', code: 'CDG', coordinates: AIRPORT_COORDINATES.CDG, note: 'Major Schengen rail & air hub' },
      { name: "Nice Côte d'Azur (NCE)", kind: 'airport', code: 'NCE', coordinates: AIRPORT_COORDINATES.NCE, note: 'French Riviera Mediterranean hub' },
      { name: 'Lyon–Saint-Exupéry (LYS)', kind: 'airport', code: 'LYS', coordinates: AIRPORT_COORDINATES.LYS, note: 'Rhône-Alpes & Alpine gateway' },
    ],
  },
  'germany-visa': {
    slug: 'germany-visa',
    mapCountryName: 'Germany',
    coordinates: [13.405, 52.52],
    pois: [
      { name: 'Brandenburg Gate, Berlin', kind: 'landmark', coordinates: [13.3777, 52.5163], note: 'Historic German capital boulevard' },
      { name: 'Bavarian Alps & Munich', kind: 'landmark', coordinates: [11.582, 48.1351], note: 'Southern castles & rail corridor' },
      { name: 'Frankfurt Airport (FRA)', kind: 'airport', code: 'FRA', coordinates: AIRPORT_COORDINATES.FRA, note: 'Central European aviation hub' },
      { name: 'Munich Airport (MUC)', kind: 'airport', code: 'MUC', coordinates: AIRPORT_COORDINATES.MUC, note: 'Bavarian & Alpine international hub' },
      { name: 'Berlin Brandenburg (BER)', kind: 'airport', code: 'BER', coordinates: AIRPORT_COORDINATES.BER, note: 'German capital international airport' },
    ],
  },
  'italy-visa': {
    slug: 'italy-visa',
    mapCountryName: 'Italy',
    coordinates: [12.4964, 41.9028],
    pois: [
      { name: 'Colosseum & Roman Forum', kind: 'landmark', coordinates: [12.4922, 41.8902], note: 'Ancient Roman architectural core' },
      { name: 'Venice Grand Canal', kind: 'landmark', coordinates: [12.3155, 45.4408], note: 'Adriatic lagoon heritage city' },
      { name: 'Rome Fiumicino (FCO)', kind: 'airport', code: 'FCO', coordinates: AIRPORT_COORDINATES.FCO, note: 'Southern European international gateway' },
      { name: 'Milan Malpensa (MXP)', kind: 'airport', code: 'MXP', coordinates: AIRPORT_COORDINATES.MXP, note: 'Northern Italy & Lake Como hub' },
      { name: 'Venice Marco Polo (VCE)', kind: 'airport', code: 'VCE', coordinates: AIRPORT_COORDINATES.VCE, note: 'Adriatic lagoon arrival airport' },
    ],
  },
  'spain-visa': {
    slug: 'spain-visa',
    mapCountryName: 'Spain',
    coordinates: [-3.7038, 40.4168],
    pois: [
      { name: 'Sagrada Familia, Barcelona', kind: 'landmark', coordinates: [2.1744, 41.4036], note: 'Gaudí modernist basilica' },
      { name: 'Alhambra & Royal Madrid', kind: 'landmark', coordinates: [-3.5881, 37.1761], note: 'Andalusian & Castilian heritage' },
      { name: 'Madrid-Barajas Intl (MAD)', kind: 'airport', code: 'MAD', coordinates: AIRPORT_COORDINATES.MAD, note: 'Iberian aviation & high-speed rail hub' },
      { name: 'Barcelona–El Prat (BCN)', kind: 'airport', code: 'BCN', coordinates: AIRPORT_COORDINATES.BCN, note: 'Catalonia Mediterranean gateway' },
      { name: 'Málaga–Costa del Sol (AGP)', kind: 'airport', code: 'AGP', coordinates: AIRPORT_COORDINATES.AGP, note: 'Andalusia & southern coast hub' },
    ],
  },
  'netherlands-visa': {
    slug: 'netherlands-visa',
    mapCountryName: 'Netherlands',
    coordinates: [4.9041, 52.3676],
    pois: [
      { name: 'Amsterdam Canal Ring', kind: 'landmark', coordinates: [4.8897, 52.3667], note: 'UNESCO 17th-century waterways' },
      { name: 'Kinderdijk & Delft', kind: 'landmark', coordinates: [4.6378, 51.8833], note: 'Historic windmills & ceramics' },
      { name: 'Amsterdam Schiphol (AMS)', kind: 'airport', code: 'AMS', coordinates: AIRPORT_COORDINATES.AMS, note: 'Major Benelux air-rail interchange' },
    ],
  },
  'switzerland-visa': {
    slug: 'switzerland-visa',
    mapCountryName: 'Switzerland',
    coordinates: [8.5417, 47.3769],
    pois: [
      { name: 'Zermatt & Matterhorn Peak', kind: 'landmark', coordinates: [7.6586, 45.9763], note: 'Car-free Alpine panorama' },
      { name: 'Lucerne Lake & Interlaken', kind: 'landmark', coordinates: [8.3093, 47.0502], note: 'Scenic Swiss rail junction' },
      { name: 'Zurich Airport (ZRH)', kind: 'airport', code: 'ZRH', coordinates: AIRPORT_COORDINATES.ZRH, note: 'Central Alpine rail-connected hub' },
      { name: 'Geneva Airport (GVA)', kind: 'airport', code: 'GVA', coordinates: AIRPORT_COORDINATES.GVA, note: 'Western Lake Geneva & Mont Blanc hub' },
    ],
  },
  'greece-visa': {
    slug: 'greece-visa',
    mapCountryName: 'Greece',
    coordinates: [23.7275, 37.9838],
    pois: [
      { name: 'Acropolis of Athens', kind: 'landmark', coordinates: [23.7257, 37.9715], note: 'Classical hilltop citadel' },
      { name: 'Santorini Caldera, Oia', kind: 'landmark', coordinates: [25.3753, 36.4618], note: 'Aegean island blue-domed cliffs' },
      { name: 'Athens Intl (ATH)', kind: 'airport', code: 'ATH', coordinates: AIRPORT_COORDINATES.ATH, note: 'Main Greek mainland & island hub' },
      { name: 'Santorini Airport (JTR)', kind: 'airport', code: 'JTR', coordinates: AIRPORT_COORDINATES.JTR, note: 'Cyclades island gateway' },
      { name: 'Heraklion Intl (HER)', kind: 'airport', code: 'HER', coordinates: AIRPORT_COORDINATES.HER, note: 'Crete Mediterranean gateway' },
    ],
  },
  'portugal-visa': {
    slug: 'portugal-visa',
    mapCountryName: 'Portugal',
    coordinates: [-9.1393, 38.7223],
    pois: [
      { name: 'Belém Tower & Alfama, Lisbon', kind: 'landmark', coordinates: [-9.216, 38.6916], note: 'Atlantic maritime heritage' },
      { name: 'Porto Ribeira & Douro', kind: 'landmark', coordinates: [-8.6131, 41.1407], note: 'Northern riverfront hillside' },
      { name: 'Lisbon Humberto Delgado (LIS)', kind: 'airport', code: 'LIS', coordinates: AIRPORT_COORDINATES.LIS, note: 'Western European coastal gateway' },
      { name: 'Porto Francisco Sá Carneiro (OPO)', kind: 'airport', code: 'OPO', coordinates: AIRPORT_COORDINATES.OPO, note: 'Northern Portugal & Douro hub' },
    ],
  },
  'austria-visa': {
    slug: 'austria-visa',
    mapCountryName: 'Austria',
    coordinates: [16.3738, 48.2082],
    pois: [
      { name: 'Schönbrunn & St. Stephen’s', kind: 'landmark', coordinates: [16.3122, 48.1858], note: 'Imperial Viennese palace & square' },
      { name: 'Salzburg Old Town', kind: 'landmark', coordinates: [13.055, 47.8095], note: 'Alpine baroque citadel' },
      { name: 'Vienna Intl (VIE)', kind: 'airport', code: 'VIE', coordinates: AIRPORT_COORDINATES.VIE, note: 'Central European Danube hub' },
      { name: 'Salzburg Airport (SZG)', kind: 'airport', code: 'SZG', coordinates: AIRPORT_COORDINATES.SZG, note: 'Austrian Alps & lake district gateway' },
    ],
  },
  'belgium-visa': {
    slug: 'belgium-visa',
    mapCountryName: 'Belgium',
    coordinates: [4.3517, 50.8503],
    pois: [
      { name: 'Grand Place & Atomium', kind: 'landmark', coordinates: [4.3524, 50.8467], note: 'Brussels guildhalls & landmark' },
      { name: 'Bruges Medieval Canals', kind: 'landmark', coordinates: [3.2247, 51.2093], note: 'Flanders heritage town' },
      { name: 'Brussels Airport (BRU)', kind: 'airport', code: 'BRU', coordinates: AIRPORT_COORDINATES.BRU, note: 'EU capital air & Eurostar hub' },
    ],
  },
  'sweden-visa': {
    slug: 'sweden-visa',
    mapCountryName: 'Sweden',
    coordinates: [18.0686, 59.3293],
    pois: [
      { name: 'Gamla Stan Archipelago', kind: 'landmark', coordinates: [18.0706, 59.3251], note: 'Stockholm island old town' },
      { name: 'Gothenburg West Coast', kind: 'landmark', coordinates: [11.9746, 57.7089], note: 'Scandinavian maritime city' },
      { name: 'Stockholm Arlanda (ARN)', kind: 'airport', code: 'ARN', coordinates: AIRPORT_COORDINATES.ARN, note: 'Swedish international airport' },
      { name: 'Göteborg Landvetter (GOT)', kind: 'airport', code: 'GOT', coordinates: AIRPORT_COORDINATES.GOT, note: 'Western Sweden coastal gateway' },
    ],
  },
  'norway-visa': {
    slug: 'norway-visa',
    mapCountryName: 'Norway',
    coordinates: [10.7522, 59.9139],
    pois: [
      { name: 'Geirangerfjord & Bergen', kind: 'landmark', coordinates: [7.2059, 62.1016], note: 'Western fjord cliffs & waterfalls' },
      { name: 'Tromsø Arctic Aurora Zone', kind: 'landmark', coordinates: [18.9553, 69.6492], note: 'Northern lights coastal gateway' },
      { name: 'Oslo Gardermoen (OSL)', kind: 'airport', code: 'OSL', coordinates: AIRPORT_COORDINATES.OSL, note: 'Norwegian international hub' },
      { name: 'Bergen Flesland (BGO)', kind: 'airport', code: 'BGO', coordinates: AIRPORT_COORDINATES.BGO, note: 'Western fjords arrival airport' },
      { name: 'Tromsø Airport (TOS)', kind: 'airport', code: 'TOS', coordinates: AIRPORT_COORDINATES.TOS, note: 'Arctic Circle aurora gateway' },
    ],
  },
  'denmark-visa': {
    slug: 'denmark-visa',
    mapCountryName: 'Denmark',
    coordinates: [12.5683, 55.6761],
    pois: [
      { name: 'Nyhavn Canalfront, Copenhagen', kind: 'landmark', coordinates: [12.5906, 55.6799], note: '17th-century harbourfront gables' },
      { name: 'Rosenborg & Tivoli Quarter', kind: 'landmark', coordinates: [12.5773, 55.6858], note: 'Royal parks & civic gardens' },
      { name: 'Copenhagen Airport (CPH)', kind: 'airport', code: 'CPH', coordinates: AIRPORT_COORDINATES.CPH, note: 'Scandinavian Øresund hub' },
    ],
  },
  'finland-visa': {
    slug: 'finland-visa',
    mapCountryName: 'Finland',
    coordinates: [24.9384, 60.1699],
    pois: [
      { name: 'Helsinki Cathedral & Suomenlinna', kind: 'landmark', coordinates: [24.9522, 60.1704], note: 'Baltic sea fortress & square' },
      { name: 'Rovaniemi Lapland Village', kind: 'landmark', coordinates: [25.7294, 66.5039], note: 'Arctic Circle winter retreat' },
      { name: 'Helsinki-Vantaa (HEL)', kind: 'airport', code: 'HEL', coordinates: AIRPORT_COORDINATES.HEL, note: 'Nordic-Asian transit gateway' },
      { name: 'Rovaniemi Airport (RVN)', kind: 'airport', code: 'RVN', coordinates: AIRPORT_COORDINATES.RVN, note: 'Lapland & Arctic Circle airport' },
    ],
  },
  'czech-republic-visa': {
    slug: 'czech-republic-visa',
    mapCountryName: 'Czechia',
    coordinates: [14.4378, 50.0755],
    pois: [
      { name: 'Charles Bridge & Prague Castle', kind: 'landmark', coordinates: [14.4114, 50.0865], note: 'Vltava river historic skyline' },
      { name: 'Old Town Astronomical Clock', kind: 'landmark', coordinates: [14.4208, 50.087], note: 'Medieval central square' },
      { name: 'Václav Havel Prague (PRG)', kind: 'airport', code: 'PRG', coordinates: AIRPORT_COORDINATES.PRG, note: 'Bohemian international airport' },
    ],
  },
  'poland-visa': {
    slug: 'poland-visa',
    mapCountryName: 'Poland',
    coordinates: [21.0122, 52.2297],
    pois: [
      { name: 'Kraków Wawel & Main Square', kind: 'landmark', coordinates: [19.9366, 50.0619], note: 'UNESCO royal castle & Cloth Hall' },
      { name: 'Warsaw Royal Route', kind: 'landmark', coordinates: [21.0138, 52.2478], note: 'Rebuilt riverside capital' },
      { name: 'Warsaw Chopin (WAW)', kind: 'airport', code: 'WAW', coordinates: AIRPORT_COORDINATES.WAW, note: 'Central-Eastern European hub' },
      { name: 'Kraków John Paul II (KRK)', kind: 'airport', code: 'KRK', coordinates: AIRPORT_COORDINATES.KRK, note: 'Southern heritage & Tatra gateway' },
    ],
  },
  'schengen-visa': {
    slug: 'schengen-visa',
    mapCountryName: null,
    coordinates: [9.19, 47.9],
    pois: [
      { name: 'Paris & Brussels Core Corridor', kind: 'landmark', coordinates: [2.3522, 48.8566], note: 'High-speed rail Schengen heartland' },
      { name: 'Central Alpine & Italian Axis', kind: 'landmark', coordinates: [12.4964, 41.9028], note: 'Switzerland to Rome multi-city route' },
      { name: 'Paris Charles de Gaulle (CDG)', kind: 'airport', code: 'CDG', coordinates: AIRPORT_COORDINATES.CDG, note: 'Western Schengen primary hub' },
      { name: 'Frankfurt Airport (FRA)', kind: 'airport', code: 'FRA', coordinates: AIRPORT_COORDINATES.FRA, note: 'Central Schengen transit hub' },
      { name: 'Amsterdam Schiphol (AMS)', kind: 'airport', code: 'AMS', coordinates: AIRPORT_COORDINATES.AMS, note: 'Northern Schengen gateway' },
      { name: 'Rome Fiumicino (FCO)', kind: 'airport', code: 'FCO', coordinates: AIRPORT_COORDINATES.FCO, note: 'Southern Schengen entry port' },
    ],
  },
  'turkey-visa': {
    slug: 'turkey-visa',
    mapCountryName: 'Turkey',
    coordinates: [28.9784, 41.0082],
    pois: [
      { name: 'Bosphorus & Sultanahmet, Istanbul', kind: 'landmark', coordinates: [28.9802, 41.0054], note: 'Transcontinental waterfront skyline' },
      { name: 'Cappadocia Göreme Valleys', kind: 'landmark', coordinates: [34.8289, 38.6431], note: 'Volcanic rock valleys & balloons' },
      { name: 'Istanbul Airport (IST)', kind: 'airport', code: 'IST', coordinates: AIRPORT_COORDINATES.IST, note: 'Global Europe-Asia-MENA megahub' },
      { name: 'Sabiha Gökçen (SAW)', kind: 'airport', code: 'SAW', coordinates: AIRPORT_COORDINATES.SAW, note: 'Istanbul Asian-side hub' },
      { name: 'Kayseri Airport (ASR)', kind: 'airport', code: 'ASR', coordinates: AIRPORT_COORDINATES.ASR, note: 'Cappadocia valley gateway' },
      { name: 'Antalya Airport (AYT)', kind: 'airport', code: 'AYT', coordinates: AIRPORT_COORDINATES.AYT, note: 'Turquoise Coast Mediterranean hub' },
    ],
  },
  'azerbaijan-visa': {
    slug: 'azerbaijan-visa',
    mapCountryName: 'Azerbaijan',
    coordinates: [49.8671, 40.4093],
    pois: [
      { name: 'Baku Flame Towers & Icherisheher', kind: 'landmark', coordinates: [49.8269, 40.3596], note: 'Caspian skyline & walled Old City' },
      { name: 'Gabala Caucasus Peaks', kind: 'landmark', coordinates: [47.8492, 40.9814], note: 'Mountain cableways & resorts' },
      { name: 'Heydar Aliyev Intl (GYD)', kind: 'airport', code: 'GYD', coordinates: AIRPORT_COORDINATES.GYD, note: 'Baku international gateway' },
    ],
  },
  'bahrain-visa': {
    slug: 'bahrain-visa',
    mapCountryName: null,
    coordinates: [50.586, 26.2285],
    pois: [
      { name: 'Manama World Trade Center', kind: 'landmark', coordinates: [50.5812, 26.2391], note: 'Twin-sail financial skyline' },
      { name: 'Qal’at al-Bahrain Fort', kind: 'landmark', coordinates: [50.5205, 26.2336], note: 'UNESCO Dilmun coastal citadel' },
      { name: 'Bahrain Intl (BAH)', kind: 'airport', code: 'BAH', coordinates: AIRPORT_COORDINATES.BAH, note: 'Gulf island aviation hub' },
    ],
  },
  'morocco-visa': {
    slug: 'morocco-visa',
    mapCountryName: 'Morocco',
    coordinates: [-7.9811, 31.6295],
    pois: [
      { name: 'Marrakech Koutoubia & Medina', kind: 'landmark', coordinates: [-7.9935, 31.6238], note: 'Terracotta souks & High Atlas backdrop' },
      { name: 'Casablanca Hassan II Waterfront', kind: 'landmark', coordinates: [-7.6327, 33.6085], note: 'Atlantic architectural mosque' },
      { name: 'Mohammed V Intl (CMN)', kind: 'airport', code: 'CMN', coordinates: AIRPORT_COORDINATES.CMN, note: 'North-West Africa aviation hub' },
      { name: 'Marrakesh Menara (RAK)', kind: 'airport', code: 'RAK', coordinates: AIRPORT_COORDINATES.RAK, note: 'Atlas & imperial city gateway' },
    ],
  },
  'egypt-visa': {
    slug: 'egypt-visa',
    mapCountryName: 'Egypt',
    coordinates: [31.2357, 30.0444],
    pois: [
      { name: 'Pyramids of Giza & Sphinx', kind: 'landmark', coordinates: [31.1342, 29.9792], note: 'Ancient plateau monuments' },
      { name: 'Luxor Karnak & Red Sea', kind: 'landmark', coordinates: [32.6396, 25.6872], note: 'Nile valley temples & Sharm reefs' },
      { name: 'Cairo Intl (CAI)', kind: 'airport', code: 'CAI', coordinates: AIRPORT_COORDINATES.CAI, note: 'Nile & Red Sea arrival hub' },
      { name: 'Sharm El Sheikh Intl (SSH)', kind: 'airport', code: 'SSH', coordinates: AIRPORT_COORDINATES.SSH, note: 'Sinai Red Sea resort gateway' },
    ],
  },
  'south-africa-visa': {
    slug: 'south-africa-visa',
    mapCountryName: 'South Africa',
    coordinates: [18.4241, -33.9249],
    pois: [
      { name: 'Table Mountain & Camps Bay', kind: 'landmark', coordinates: [18.4031, -33.9628], note: 'Sandstone cliffs & Atlantic coast' },
      { name: 'Kruger National Park', kind: 'landmark', coordinates: [31.5547, -23.9884], note: 'Premier Big-Five wildlife reserve' },
      { name: 'O. R. Tambo Intl (JNB)', kind: 'airport', code: 'JNB', coordinates: AIRPORT_COORDINATES.JNB, note: 'Johannesburg & Kruger safari hub' },
      { name: 'Cape Town Intl (CPT)', kind: 'airport', code: 'CPT', coordinates: AIRPORT_COORDINATES.CPT, note: 'Southern coastal international hub' },
    ],
  },
  'kenya-visa': {
    slug: 'kenya-visa',
    mapCountryName: 'Kenya',
    coordinates: [36.8219, -1.2921],
    pois: [
      { name: 'Amboseli & Kilimanjaro Vista', kind: 'landmark', coordinates: [37.2606, -2.6527], note: 'Acacia savannah & mountain backdrop' },
      { name: 'Maasai Mara & Diani Coast', kind: 'landmark', coordinates: [35.1439, -1.4061], note: 'Safari plains & Indian Ocean beaches' },
      { name: 'Jomo Kenyatta Intl (NBO)', kind: 'airport', code: 'NBO', coordinates: AIRPORT_COORDINATES.NBO, note: 'East Africa safari & business hub' },
      { name: 'Moi Intl (MBA)', kind: 'airport', code: 'MBA', coordinates: AIRPORT_COORDINATES.MBA, note: 'Mombasa & Indian Ocean beach hub' },
    ],
  },
  'zimbabwe-visa': {
    slug: 'zimbabwe-visa',
    mapCountryName: 'Zimbabwe',
    coordinates: [25.8572, -17.9243],
    pois: [
      { name: 'Victoria Falls Rainforest', kind: 'landmark', coordinates: [25.8572, -17.9243], note: 'Zambezi gorge & mist viewpoints' },
      { name: 'Hwange & Great Zimbabwe', kind: 'landmark', coordinates: [26.5, -18.7], note: 'Wildlife reserve & stone ruins' },
      { name: 'Robert Gabriel Mugabe Intl (HRE)', kind: 'airport', code: 'HRE', coordinates: AIRPORT_COORDINATES.HRE, note: 'Harare capital international airport' },
      { name: 'Victoria Falls Airport (VFA)', kind: 'airport', code: 'VFA', coordinates: AIRPORT_COORDINATES.VFA, note: 'Direct gateway to the falls' },
    ],
  },
};

export const FEATURED_TRAVEL_ROUTES: FeaturedTravelRoute[] = [
  {
    id: 'route-sea-corridor',
    name: 'Southeast Asia Air Corridor',
    region: 'asian',
    corridorSummary: 'Dubai → Kuala Lumpur → Bangkok → Singapore → Bali',
    flightDurationEstimate: 'Multi-city Asia pass · 2–4 hr hops',
    color: '#0EA5E9',
    stops: [
      { label: 'Dubai Hub', code: 'DXB', coordinates: AIRPORT_COORDINATES.DXB },
      { label: 'Malaysia', code: 'KUL', slug: 'malaysia', coordinates: [101.6869, 3.139] },
      { label: 'Thailand', code: 'BKK', slug: 'thailand', coordinates: [100.5018, 13.7563] },
      { label: 'Singapore', code: 'SIN', slug: 'singapore', coordinates: [103.8198, 1.3521] },
      { label: 'Indonesia', code: 'DPS', slug: 'indonesia', coordinates: [115.1889, -8.4095] },
    ],
  },
  {
    id: 'route-east-asia',
    name: 'East Asia Express',
    region: 'asian',
    corridorSummary: 'Doha → Hong Kong → Tokyo → Seoul',
    flightDurationEstimate: 'Long-haul + East Asia link',
    color: '#DEC17E',
    stops: [
      { label: 'Doha Hub', code: 'DOH', coordinates: AIRPORT_COORDINATES.DOH },
      { label: 'Hong Kong', code: 'HKG', slug: 'hong-kong', coordinates: [114.1694, 22.3193] },
      { label: 'Japan', code: 'HND', slug: 'japan', coordinates: [139.6917, 35.6895] },
      { label: 'South Korea', code: 'ICN', slug: 'south-korea', coordinates: [126.978, 37.5665] },
    ],
  },
  {
    id: 'route-commonwealth',
    name: 'Transatlantic & Pacific Link',
    region: 'english',
    corridorSummary: 'London → New York → Toronto → Sydney → Auckland',
    flightDurationEstimate: 'Round-the-world flagship corridor',
    color: '#2563EB',
    stops: [
      { label: 'United Kingdom', code: 'LHR', slug: 'uk-visa', coordinates: [-0.1276, 51.5072] },
      { label: 'United States', code: 'JFK', slug: 'usa-visa', coordinates: [-74.006, 40.7128] },
      { label: 'Canada', code: 'YYZ', slug: 'canada-visa', coordinates: [-79.3832, 43.6532] },
      { label: 'Australia', code: 'SYD', slug: 'australia-visa', coordinates: [151.2093, -33.8688] },
      { label: 'New Zealand', code: 'AKL', slug: 'new-zealand-visa', coordinates: [174.7633, -36.8485] },
    ],
  },
  {
    id: 'route-schengen',
    name: 'Schengen Rail & Air Circuit',
    region: 'schengen',
    corridorSummary: 'Paris → Frankfurt → Zurich → Rome → Athens',
    flightDurationEstimate: 'Uniform Type-C Visa multi-city tour',
    color: '#16A34A',
    stops: [
      { label: 'France', code: 'CDG', slug: 'france-visa', coordinates: [2.3522, 48.8566] },
      { label: 'Germany', code: 'FRA', slug: 'germany-visa', coordinates: [13.405, 52.52] },
      { label: 'Switzerland', code: 'ZRH', slug: 'switzerland-visa', coordinates: [8.5417, 47.3769] },
      { label: 'Italy', code: 'FCO', slug: 'italy-visa', coordinates: [12.4964, 41.9028] },
      { label: 'Greece', code: 'ATH', slug: 'greece-visa', coordinates: [23.7275, 37.9838] },
    ],
  },
  {
    id: 'route-mena-africa',
    name: 'MENA & Safari Corridor',
    region: 'middle_east_other',
    corridorSummary: 'Istanbul → Baku → Cairo → Nairobi → Cape Town',
    flightDurationEstimate: 'Eurasia to Southern Africa',
    color: '#D97706',
    stops: [
      { label: 'Turkey', code: 'IST', slug: 'turkey-visa', coordinates: [28.9784, 41.0082] },
      { label: 'Azerbaijan', code: 'GYD', slug: 'azerbaijan-visa', coordinates: [49.8671, 40.4093] },
      { label: 'Egypt', code: 'CAI', slug: 'egypt-visa', coordinates: [31.2357, 30.0444] },
      { label: 'Kenya', code: 'NBO', slug: 'kenya-visa', coordinates: [36.8219, -1.2921] },
      { label: 'South Africa', code: 'CPT', slug: 'south-africa-visa', coordinates: [18.4241, -33.9249] },
    ],
  },
];
