import { AirportOption } from '../types/travel.ts';

export const INTERNATIONAL_AIRPORTS: AirportOption[] = [
  { code: 'DXB', city: 'Dubai', country: 'United Arab Emirates', airportName: 'Dubai International Airport', region: 'Middle East', category: 'international' },
  { code: 'AUH', city: 'Abu Dhabi', country: 'United Arab Emirates', airportName: 'Zayed International Airport', region: 'Middle East', category: 'international' },
  { code: 'DOH', city: 'Doha', country: 'Qatar', airportName: 'Hamad International Airport', region: 'Middle East', category: 'international' },
  { code: 'JED', city: 'Jeddah', country: 'Saudi Arabia', airportName: 'King Abdulaziz International Airport', region: 'Middle East', category: 'international' },
  { code: 'MED', city: 'Madinah', country: 'Saudi Arabia', airportName: 'Prince Mohammad bin Abdulaziz Airport', region: 'Middle East', category: 'international' },
  { code: 'RUH', city: 'Riyadh', country: 'Saudi Arabia', airportName: 'King Khalid International Airport', region: 'Middle East', category: 'international' },
  { code: 'BAH', city: 'Manama', country: 'Bahrain', airportName: 'Bahrain International Airport', region: 'Middle East', category: 'international' },
  { code: 'KWI', city: 'Kuwait City', country: 'Kuwait', airportName: 'Kuwait International Airport', region: 'Middle East', category: 'international' },
  { code: 'MCT', city: 'Muscat', country: 'Oman', airportName: 'Muscat International Airport', region: 'Middle East', category: 'international' },
  { code: 'ADD', city: 'Addis Ababa', country: 'Ethiopia', airportName: 'Bole International Airport', region: 'Africa', category: 'international' },
  { code: 'KHI', city: 'Karachi', country: 'Pakistan', airportName: 'Jinnah International Airport', region: 'South Asia', category: 'international' },
  { code: 'LHE', city: 'Lahore', country: 'Pakistan', airportName: 'Allama Iqbal International Airport', region: 'South Asia', category: 'international' },
  { code: 'ISB', city: 'Islamabad', country: 'Pakistan', airportName: 'Islamabad International Airport', region: 'South Asia', category: 'international' },
  { code: 'DAC', city: 'Dhaka', country: 'Bangladesh', airportName: 'Hazrat Shahjalal International Airport', region: 'South Asia', category: 'international' },
  { code: 'CGP', city: 'Chattogram', country: 'Bangladesh', airportName: 'Shah Amanat International Airport', region: 'South Asia', category: 'international' },
  { code: 'DEL', city: 'New Delhi', country: 'India', airportName: 'Indira Gandhi International Airport', region: 'South Asia', category: 'international' },
  { code: 'BOM', city: 'Mumbai', country: 'India', airportName: 'Chhatrapati Shivaji Maharaj International Airport', region: 'South Asia', category: 'international' },
  { code: 'CMB', city: 'Colombo', country: 'Sri Lanka', airportName: 'Bandaranaike International Airport', region: 'South Asia', category: 'international' },
  { code: 'KTM', city: 'Kathmandu', country: 'Nepal', airportName: 'Tribhuvan International Airport', region: 'South Asia', category: 'international' },
  { code: 'MLE', city: 'Malé', country: 'Maldives', airportName: 'Velana International Airport', region: 'South Asia', category: 'international' },
  { code: 'KUL', city: 'Kuala Lumpur', country: 'Malaysia', airportName: 'Kuala Lumpur International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'PEN', city: 'Penang', country: 'Malaysia', airportName: 'Penang International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'LGK', city: 'Langkawi', country: 'Malaysia', airportName: 'Langkawi International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'BKK', city: 'Bangkok', country: 'Thailand', airportName: 'Suvarnabhumi Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'HKT', city: 'Phuket', country: 'Thailand', airportName: 'Phuket International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'CNX', city: 'Chiang Mai', country: 'Thailand', airportName: 'Chiang Mai International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'SIN', city: 'Singapore', country: 'Singapore', airportName: 'Singapore Changi Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'CGK', city: 'Jakarta', country: 'Indonesia', airportName: 'Soekarno-Hatta International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'DPS', city: 'Bali (Denpasar)', country: 'Indonesia', airportName: 'Ngurah Rai International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'SGN', city: 'Ho Chi Minh City', country: 'Vietnam', airportName: 'Tan Son Nhat International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'HAN', city: 'Hanoi', country: 'Vietnam', airportName: 'Noi Bai International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'DAD', city: 'Da Nang', country: 'Vietnam', airportName: 'Da Nang International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'PNH', city: 'Phnom Penh', country: 'Cambodia', airportName: 'Phnom Penh International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'SAI', city: 'Siem Reap', country: 'Cambodia', airportName: 'Siem Reap–Angkor International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'MNL', city: 'Manila', country: 'Philippines', airportName: 'Ninoy Aquino International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'CEB', city: 'Cebu', country: 'Philippines', airportName: 'Mactan–Cebu International Airport', region: 'Southeast Asia', category: 'international' },
  { code: 'HKG', city: 'Hong Kong', country: 'Hong Kong', airportName: 'Hong Kong International Airport', region: 'East Asia', category: 'international' },
  { code: 'NRT', city: 'Tokyo', country: 'Japan', airportName: 'Narita International Airport', region: 'East Asia', category: 'international' },
  { code: 'HND', city: 'Tokyo', country: 'Japan', airportName: 'Haneda Airport', region: 'East Asia', category: 'international' },
  { code: 'KIX', city: 'Osaka', country: 'Japan', airportName: 'Kansai International Airport', region: 'East Asia', category: 'international' },
  { code: 'ICN', city: 'Seoul', country: 'South Korea', airportName: 'Incheon International Airport', region: 'East Asia', category: 'international' },
  { code: 'PEK', city: 'Beijing', country: 'China', airportName: 'Beijing Capital International Airport', region: 'East Asia', category: 'international' },
  { code: 'PVG', city: 'Shanghai', country: 'China', airportName: 'Shanghai Pudong International Airport', region: 'East Asia', category: 'international' },
  { code: 'CAN', city: 'Guangzhou', country: 'China', airportName: 'Guangzhou Baiyun International Airport', region: 'East Asia', category: 'international' },
  { code: 'LHR', city: 'London', country: 'United Kingdom', airportName: 'London Heathrow Airport', region: 'Europe', category: 'international' },
  { code: 'LGW', city: 'London', country: 'United Kingdom', airportName: 'London Gatwick Airport', region: 'Europe', category: 'international' },
  { code: 'MAN', city: 'Manchester', country: 'United Kingdom', airportName: 'Manchester Airport', region: 'Europe', category: 'international' },
  { code: 'CDG', city: 'Paris', country: 'France', airportName: 'Charles de Gaulle Airport', region: 'Europe', category: 'international' },
  { code: 'NCE', city: 'Nice', country: 'France', airportName: "Nice Côte d'Azur Airport", region: 'Europe', category: 'international' },
  { code: 'LYS', city: 'Lyon', country: 'France', airportName: 'Lyon–Saint-Exupéry Airport', region: 'Europe', category: 'international' },
  { code: 'FRA', city: 'Frankfurt', country: 'Germany', airportName: 'Frankfurt Airport', region: 'Europe', category: 'international' },
  { code: 'MUC', city: 'Munich', country: 'Germany', airportName: 'Munich Airport', region: 'Europe', category: 'international' },
  { code: 'BER', city: 'Berlin', country: 'Germany', airportName: 'Berlin Brandenburg Airport', region: 'Europe', category: 'international' },
  { code: 'FCO', city: 'Rome', country: 'Italy', airportName: 'Leonardo da Vinci–Fiumicino Airport', region: 'Europe', category: 'international' },
  { code: 'MXP', city: 'Milan', country: 'Italy', airportName: 'Milan Malpensa Airport', region: 'Europe', category: 'international' },
  { code: 'VCE', city: 'Venice', country: 'Italy', airportName: 'Venice Marco Polo Airport', region: 'Europe', category: 'international' },
  { code: 'MAD', city: 'Madrid', country: 'Spain', airportName: 'Adolfo Suárez Madrid–Barajas Airport', region: 'Europe', category: 'international' },
  { code: 'BCN', city: 'Barcelona', country: 'Spain', airportName: 'Josep Tarradellas Barcelona-El Prat Airport', region: 'Europe', category: 'international' },
  { code: 'AGP', city: 'Málaga', country: 'Spain', airportName: 'Málaga–Costa del Sol Airport', region: 'Europe', category: 'international' },
  { code: 'AMS', city: 'Amsterdam', country: 'Netherlands', airportName: 'Amsterdam Airport Schiphol', region: 'Europe', category: 'international' },
  { code: 'ZRH', city: 'Zurich', country: 'Switzerland', airportName: 'Zurich Airport', region: 'Europe', category: 'international' },
  { code: 'GVA', city: 'Geneva', country: 'Switzerland', airportName: 'Geneva Airport', region: 'Europe', category: 'international' },
  { code: 'ATH', city: 'Athens', country: 'Greece', airportName: 'Athens International Airport', region: 'Europe', category: 'international' },
  { code: 'JTR', city: 'Santorini', country: 'Greece', airportName: 'Santorini Airport', region: 'Europe', category: 'international' },
  { code: 'HER', city: 'Crete', country: 'Greece', airportName: 'Heraklion International Airport', region: 'Europe', category: 'international' },
  { code: 'LIS', city: 'Lisbon', country: 'Portugal', airportName: 'Humberto Delgado Airport', region: 'Europe', category: 'international' },
  { code: 'OPO', city: 'Porto', country: 'Portugal', airportName: 'Francisco Sá Carneiro Airport', region: 'Europe', category: 'international' },
  { code: 'VIE', city: 'Vienna', country: 'Austria', airportName: 'Vienna International Airport', region: 'Europe', category: 'international' },
  { code: 'SZG', city: 'Salzburg', country: 'Austria', airportName: 'Salzburg Airport', region: 'Europe', category: 'international' },
  { code: 'BRU', city: 'Brussels', country: 'Belgium', airportName: 'Brussels Airport', region: 'Europe', category: 'international' },
  { code: 'ARN', city: 'Stockholm', country: 'Sweden', airportName: 'Stockholm Arlanda Airport', region: 'Europe', category: 'international' },
  { code: 'GOT', city: 'Gothenburg', country: 'Sweden', airportName: 'Göteborg Landvetter Airport', region: 'Europe', category: 'international' },
  { code: 'OSL', city: 'Oslo', country: 'Norway', airportName: 'Oslo Airport, Gardermoen', region: 'Europe', category: 'international' },
  { code: 'BGO', city: 'Bergen', country: 'Norway', airportName: 'Bergen Airport, Flesland', region: 'Europe', category: 'international' },
  { code: 'TOS', city: 'Tromsø', country: 'Norway', airportName: 'Tromsø Airport', region: 'Europe', category: 'international' },
  { code: 'CPH', city: 'Copenhagen', country: 'Denmark', airportName: 'Copenhagen Airport', region: 'Europe', category: 'international' },
  { code: 'HEL', city: 'Helsinki', country: 'Finland', airportName: 'Helsinki-Vantaa Airport', region: 'Europe', category: 'international' },
  { code: 'RVN', city: 'Rovaniemi', country: 'Finland', airportName: 'Rovaniemi Airport', region: 'Europe', category: 'international' },
  { code: 'PRG', city: 'Prague', country: 'Czech Republic', airportName: 'Václav Havel Airport Prague', region: 'Europe', category: 'international' },
  { code: 'WAW', city: 'Warsaw', country: 'Poland', airportName: 'Warsaw Chopin Airport', region: 'Europe', category: 'international' },
  { code: 'KRK', city: 'Kraków', country: 'Poland', airportName: 'Kraków John Paul II International Airport', region: 'Europe', category: 'international' },
  { code: 'IST', city: 'Istanbul', country: 'Turkey', airportName: 'Istanbul Airport', region: 'Europe & Eurasia', category: 'international' },
  { code: 'SAW', city: 'Istanbul (Asian Side)', country: 'Turkey', airportName: 'Sabiha Gökçen Airport', region: 'Europe & Eurasia', category: 'international' },
  { code: 'ASR', city: 'Cappadocia', country: 'Turkey', airportName: 'Kayseri Airport', region: 'Europe & Eurasia', category: 'international' },
  { code: 'AYT', city: 'Antalya', country: 'Turkey', airportName: 'Antalya Airport', region: 'Europe & Eurasia', category: 'international' },
  { code: 'GYD', city: 'Baku', country: 'Azerbaijan', airportName: 'Heydar Aliyev International Airport', region: 'Eurasia', category: 'international' },
  { code: 'JFK', city: 'New York', country: 'United States', airportName: 'John F. Kennedy International Airport', region: 'North America', category: 'international' },
  { code: 'LAX', city: 'Los Angeles', country: 'United States', airportName: 'Los Angeles International Airport', region: 'North America', category: 'international' },
  { code: 'ORD', city: 'Chicago', country: 'United States', airportName: "O'Hare International Airport", region: 'North America', category: 'international' },
  { code: 'IAD', city: 'Washington, D.C.', country: 'United States', airportName: 'Dulles International Airport', region: 'North America', category: 'international' },
  { code: 'YYZ', city: 'Toronto', country: 'Canada', airportName: 'Toronto Pearson International Airport', region: 'North America', category: 'international' },
  { code: 'YVR', city: 'Vancouver', country: 'Canada', airportName: 'Vancouver International Airport', region: 'North America', category: 'international' },
  { code: 'YUL', city: 'Montreal', country: 'Canada', airportName: 'Montréal–Trudeau International Airport', region: 'North America', category: 'international' },
  { code: 'SYD', city: 'Sydney', country: 'Australia', airportName: 'Sydney Kingsford Smith Airport', region: 'Oceania', category: 'international' },
  { code: 'MEL', city: 'Melbourne', country: 'Australia', airportName: 'Melbourne Airport', region: 'Oceania', category: 'international' },
  { code: 'BNE', city: 'Brisbane', country: 'Australia', airportName: 'Brisbane Airport', region: 'Oceania', category: 'international' },
  { code: 'AKL', city: 'Auckland', country: 'New Zealand', airportName: 'Auckland Airport', region: 'Oceania', category: 'international' },
  { code: 'CHC', city: 'Christchurch', country: 'New Zealand', airportName: 'Christchurch Airport', region: 'Oceania', category: 'international' },
  { code: 'ZQN', city: 'Queenstown', country: 'New Zealand', airportName: 'Queenstown Airport', region: 'Oceania', category: 'international' },
  { code: 'CMN', city: 'Casablanca', country: 'Morocco', airportName: 'Mohammed V International Airport', region: 'Africa', category: 'international' },
  { code: 'RAK', city: 'Marrakech', country: 'Morocco', airportName: 'Marrakesh Menara Airport', region: 'Africa', category: 'international' },
  { code: 'CAI', city: 'Cairo', country: 'Egypt', airportName: 'Cairo International Airport', region: 'Africa', category: 'international' },
  { code: 'SSH', city: 'Sharm El Sheikh', country: 'Egypt', airportName: 'Sharm El Sheikh International Airport', region: 'Africa', category: 'international' },
  { code: 'JNB', city: 'Johannesburg', country: 'South Africa', airportName: 'O. R. Tambo International Airport', region: 'Africa', category: 'international' },
  { code: 'CPT', city: 'Cape Town', country: 'South Africa', airportName: 'Cape Town International Airport', region: 'Africa', category: 'international' },
  { code: 'NBO', city: 'Nairobi', country: 'Kenya', airportName: 'Jomo Kenyatta International Airport', region: 'Africa', category: 'international' },
  { code: 'MBA', city: 'Mombasa', country: 'Kenya', airportName: 'Moi International Airport', region: 'Africa', category: 'international' },
  { code: 'HRE', city: 'Harare', country: 'Zimbabwe', airportName: 'Robert Gabriel Mugabe International Airport', region: 'Africa', category: 'international' },
  { code: 'VFA', city: 'Victoria Falls', country: 'Zimbabwe', airportName: 'Victoria Falls Airport', region: 'Africa', category: 'international' },
];

const CURATED_CODES = new Set(INTERNATIONAL_AIRPORTS.map((a) => a.code));

const MIDDLE_EAST_COUNTRIES = new Set([
  'United Arab Emirates',
  'Saudi Arabia',
  'Qatar',
  'Bahrain',
  'Kuwait',
  'Oman',
  'Jordan',
  'Iraq',
  'Lebanon',
  'Yemen',
  'Israel',
  'Iran',
]);

function inferRegion(tz?: string, country?: string): string {
  if (country && MIDDLE_EAST_COUNTRIES.has(country)) return 'Middle East';
  if (!tz || tz === '\\N') return 'Global';
  const prefix = tz.split('/')[0];
  if (prefix === 'Europe') return 'Europe';
  if (prefix === 'Asia') return 'Asia';
  if (prefix === 'Africa') return 'Africa';
  if (prefix === 'America') return 'Americas';
  if (prefix === 'Australia' || prefix === 'Pacific') return 'Oceania';
  if (prefix === 'Indian') return 'Indian Ocean';
  if (prefix === 'Atlantic') return 'Atlantic';
  return 'Global';
}

interface IndexedAirport {
  airport: AirportOption;
  codeL: string;
  cityL: string;
  countryL: string;
  nameL: string;
  isCurated: boolean;
  isIntl: boolean;
}

function indexAirport(airport: AirportOption, isCurated: boolean): IndexedAirport {
  return {
    airport,
    codeL: airport.code.toLowerCase(),
    cityL: airport.city.toLowerCase(),
    countryL: airport.country.toLowerCase(),
    nameL: airport.airportName.toLowerCase(),
    isCurated,
    isIntl: airport.category === 'international',
  };
}

let indexedPool: IndexedAirport[] = INTERNATIONAL_AIRPORTS.map((a) => indexAirport(a, true));
let fullCatalogLoaded = false;
let fullCatalogPromise: Promise<number> | null = null;

export const GLOBAL_AIRPORT_TOTAL_HINT = 6074;

export function getLoadedAirportCount(): number {
  return fullCatalogLoaded ? indexedPool.length : GLOBAL_AIRPORT_TOTAL_HINT;
}

export function isFullAirportCatalogLoaded(): boolean {
  return fullCatalogLoaded;
}

/**
 * Dynamically imports the full 6,000+ global IATA dataset on first autocomplete interaction
 * so the initial landing bundle stays lean while all 110 curated major hubs work instantly.
 */
export function loadFullAirportCatalog(): Promise<number> {
  if (fullCatalogLoaded) return Promise.resolve(indexedPool.length);
  if (fullCatalogPromise) return fullCatalogPromise;

  fullCatalogPromise = import('@nwpr/airport-codes')
    .then(({ airports: rawList }) => {
      const seen = new Set<string>(CURATED_CODES);
      const extra: IndexedAirport[] = [];

      for (const raw of rawList) {
        const code = (raw.iata || '').trim().toUpperCase();
        if (!/^[A-Z0-9]{3}$/.test(code) || seen.has(code)) continue;
        const airportName = (raw.name || '').trim();
        const country = (raw.country || '').trim();
        if (!airportName || !country) continue;
        const rawCity = (raw.city || '').trim();
        const city = rawCity && rawCity !== '\\N' ? rawCity : airportName;
        const isIntl = /\b(international|intl|intercontinental)\b/i.test(airportName);

        seen.add(code);
        extra.push(
          indexAirport(
            {
              code,
              city,
              country,
              airportName,
              region: inferRegion(raw.tz, country),
              category: isIntl ? 'international' : 'domestic',
            },
            false
          )
        );
      }

      indexedPool = [...indexedPool, ...extra];
      fullCatalogLoaded = true;
      return indexedPool.length;
    })
    .catch(() => {
      fullCatalogPromise = null;
      return indexedPool.length;
    });

  return fullCatalogPromise;
}

export function searchAirports(
  query: string,
  scope: 'all' | 'international' | 'domestic' = 'all',
  limit = 16
): AirportOption[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    const out: AirportOption[] = [];
    for (let i = 0; i < indexedPool.length && out.length < 10; i++) {
      const entry = indexedPool[i];
      if (scope !== 'all' && entry.airport.category !== scope) continue;
      out.push(entry.airport);
    }
    return out;
  }

  const scored: { airport: AirportOption; score: number }[] = [];

  for (let i = 0; i < indexedPool.length; i++) {
    const entry = indexedPool[i];
    if (scope !== 'all' && entry.airport.category !== scope) continue;

    const { codeL, cityL, countryL, nameL, isCurated, isIntl } = entry;
    let score = 0;
    if (codeL === q) {
      score = 1000;
    } else if (codeL.startsWith(q)) {
      score = 700 + (isCurated ? 80 : isIntl ? 40 : 0);
    } else if (cityL === q) {
      score = 620 + (isCurated ? 80 : isIntl ? 40 : 0);
    } else if (cityL.startsWith(q)) {
      score = 480 + (isCurated ? 80 : isIntl ? 40 : 0);
    } else if (countryL === q || countryL.startsWith(q)) {
      score = 320 + (isCurated ? 80 : isIntl ? 40 : 0);
    } else if (nameL.startsWith(q)) {
      score = 260 + (isCurated ? 60 : isIntl ? 30 : 0);
    } else if (
      cityL.includes(q) ||
      countryL.includes(q) ||
      nameL.includes(q) ||
      codeL.includes(q)
    ) {
      score = 120 + (isCurated ? 80 : isIntl ? 40 : 0);
    }

    if (score > 0) {
      scored.push({ airport: entry.airport, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.airport.city.localeCompare(b.airport.city));
  return scored.slice(0, limit).map((s) => s.airport);
}
