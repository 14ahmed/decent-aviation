import React, { useEffect, useState } from 'react';

interface DestinationVisualProps {
  slug?: string;
  imageUrl?: string;
  theme: string;
  label: string;
  subtitle?: string;
  className?: string;
  priority?: boolean;
  compact?: boolean;
}

// Bundle local WebP photography via Vite glob so production builds resolve hashed asset URLs reliably
const BUNDLED_IMAGES = import.meta.glob('../assets/images/*.webp', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

function assetUrl(filename: string): string {
  return BUNDLED_IMAGES[`../assets/images/${filename}`] || `/src/assets/images/${filename}`;
}

export const CONCIERGE_HERO_IMAGES = {
  home: assetUrl('hero_aviation_concierge_1796298745553.webp'),
  flights: assetUrl('flights_business_cabin_1796298745823.webp'),
  visa: assetUrl('visa_consultancy_desk_1796298745941.webp'),
  umrahMakkah: assetUrl('umrah_makkah_1796715401853.webp'),
  umrahMadinah: assetUrl('umrah_madinah_1796715404342.webp'),
  hotels: assetUrl('hotels_luxury_concierge_1796298746624.webp'),
  dubai: assetUrl('hotel_dubai_1796715405312.webp'),
  about: assetUrl('about_travel_advisors_1796298748003.webp'),
} as const;

// Strictly 1-to-1 unique, verified real landmark photography per country.
// No image file is ever duplicated across two countries.
export const COUNTRY_IMAGE_MAP: Record<string, string> = {
  malaysia: assetUrl('country_malaysia_1795809213619.webp'),
  thailand: assetUrl('country_thailand_1795809213460.webp'),
  indonesia: assetUrl('country_indonesia_1795809480067.webp'),
  singapore: assetUrl('country_singapore_1795809480363.webp'),
  'sri-lanka': assetUrl('country_sri_lanka_1795809765316.webp'),
  nepal: assetUrl('country_nepal_1796715406684.webp'),
  bangladesh: assetUrl('country_bangladesh_1796716265899.webp'),
  'hong-kong': assetUrl('country_hong_kong_1796714702489.webp'),
  japan: assetUrl('country_japan_1795809212501.webp'),
  'south-korea': assetUrl('country_south_korea_1796452453367.webp'),
  china: assetUrl('country_china_1796714702569.webp'),
  vietnam: assetUrl('country_vietnam_1796452453308.webp'),
  cambodia: assetUrl('country_cambodia_1796716265539.webp'),
  philippines: assetUrl('country_philippines_1796716268103.webp'),
  maldives: assetUrl('country_maldives_1796452451346.webp'),
  'uk-visa': assetUrl('country_united_kingdom_1795809214758.webp'),
  'usa-visa': assetUrl('country_usa_1795809480976.webp'),
  'canada-visa': assetUrl('country_canada_1795809481648.webp'),
  'australia-visa': assetUrl('country_australia_1795809481735.webp'),
  'new-zealand-visa': assetUrl('country_new_zealand_1795809766315.webp'),
  'france-visa': assetUrl('country_schengen_europe_1795809215142.webp'),
  'germany-visa': assetUrl('country_germany_1796714698738.webp'),
  'italy-visa': assetUrl('country_italy_1796452447179.webp'),
  'spain-visa': assetUrl('country_spain_1796714700725.webp'),
  'netherlands-visa': assetUrl('country_netherlands_1796715407876.webp'),
  'switzerland-visa': assetUrl('country_switzerland_1796452449322.webp'),
  'greece-visa': assetUrl('country_greece_1796452450055.webp'),
  'portugal-visa': assetUrl('country_portugal_1796715408116.webp'),
  'austria-visa': assetUrl('country_austria_1796716270221.webp'),
  'belgium-visa': assetUrl('country_belgium_1796716271111.webp'),
  'sweden-visa': assetUrl('country_sweden_1796717561465.webp'),
  'norway-visa': assetUrl('country_norway_1796717563126.webp'),
  'denmark-visa': assetUrl('country_denmark_1796717564089.webp'),
  'finland-visa': assetUrl('country_finland_1796717565911.webp'),
  'czech-republic-visa': assetUrl('country_czech_republic_1796717566966.webp'),
  'poland-visa': assetUrl('country_poland_1796717567934.webp'),
  'schengen-visa': assetUrl('country_schengen_area_1796716268831.webp'),
  'turkey-visa': assetUrl('country_turkey_1795809215131.webp'),
  'azerbaijan-visa': assetUrl('country_azerbaijan_1795809766640.webp'),
  'bahrain-visa': assetUrl('country_bahrain_1796714694747.webp'),
  'morocco-visa': assetUrl('country_morocco_1795809766229.webp'),
  'egypt-visa': assetUrl('country_egypt_1795809482071.webp'),
  'south-africa-visa': assetUrl('country_south_africa_1795809767331.webp'),
  'kenya-visa': assetUrl('country_kenya_1795809768385.webp'),
  'zimbabwe-visa': assetUrl('country_zimbabwe_1796714696554.webp'),
};

export const COUNTRY_ISO_CODES: Record<string, string> = {};

export function getDestinationIsoCode(slug: string, fallbackName: string): string {
  return COUNTRY_ISO_CODES[slug] || fallbackName.slice(0, 2).toUpperCase();
}

export const UNIQUE_PHOTO_COUNTRY_SLUGS: string[] = Object.keys(COUNTRY_IMAGE_MAP);

export function hasCountryPhoto(slug?: string): boolean {
  return Boolean(slug && COUNTRY_IMAGE_MAP[slug]);
}

export function getHotelCityPhoto(city: string, country: string): string {
  const normalizedCity = city.trim().toLowerCase();
  const normalizedCountry = country.trim().toLowerCase();
  if (normalizedCity.includes('dubai') || normalizedCountry.includes('united arab emirates')) {
    return CONCIERGE_HERO_IMAGES.dubai;
  }
  if (normalizedCity.includes('kuala lumpur') || normalizedCountry.includes('malaysia')) {
    return COUNTRY_IMAGE_MAP.malaysia;
  }
  if (normalizedCity.includes('manama') || normalizedCountry.includes('bahrain')) {
    return COUNTRY_IMAGE_MAP['bahrain-visa'];
  }
  if (normalizedCity.includes('istanbul') || normalizedCountry.includes('turkey')) {
    return COUNTRY_IMAGE_MAP['turkey-visa'];
  }
  if (normalizedCity.includes('london') || normalizedCountry.includes('united kingdom')) {
    return COUNTRY_IMAGE_MAP['uk-visa'];
  }
  if (normalizedCity.includes('tokyo') || normalizedCountry.includes('japan')) {
    return COUNTRY_IMAGE_MAP.japan;
  }
  if (normalizedCity.includes('seoul') || normalizedCountry.includes('south korea')) {
    return COUNTRY_IMAGE_MAP['south-korea'];
  }
  if (normalizedCity.includes('hong kong') || normalizedCountry.includes('hong kong')) {
    return COUNTRY_IMAGE_MAP['hong-kong'];
  }
  if (
    normalizedCity.includes('shanghai') ||
    normalizedCity.includes('beijing') ||
    normalizedCity.includes('guangzhou') ||
    normalizedCountry.includes('china')
  ) {
    return COUNTRY_IMAGE_MAP.china;
  }
  if (normalizedCity.includes('kathmandu') || normalizedCity.includes('pokhara') || normalizedCountry.includes('nepal')) {
    return COUNTRY_IMAGE_MAP.nepal;
  }
  if (normalizedCity.includes('malé') || normalizedCity.includes('male') || normalizedCountry.includes('maldives')) {
    return COUNTRY_IMAGE_MAP.maldives;
  }
  if (normalizedCity.includes('hanoi') || normalizedCity.includes('ho chi minh') || normalizedCountry.includes('vietnam')) {
    return COUNTRY_IMAGE_MAP.vietnam;
  }
  if (normalizedCity.includes('madinah') || normalizedCity.includes('medina')) {
    return CONCIERGE_HERO_IMAGES.umrahMadinah;
  }
  if (normalizedCity.includes('makkah') || normalizedCity.includes('mecca') || normalizedCountry.includes('saudi')) {
    return CONCIERGE_HERO_IMAGES.umrahMakkah;
  }
  if (normalizedCity.includes('singapore')) {
    return COUNTRY_IMAGE_MAP.singapore;
  }
  if (normalizedCity.includes('paris') || normalizedCountry.includes('france')) {
    return COUNTRY_IMAGE_MAP['france-visa'];
  }
  if (
    normalizedCity.includes('berlin') ||
    normalizedCity.includes('munich') ||
    normalizedCity.includes('frankfurt') ||
    normalizedCountry.includes('germany')
  ) {
    return COUNTRY_IMAGE_MAP['germany-visa'];
  }
  if (
    normalizedCity.includes('madrid') ||
    normalizedCity.includes('barcelona') ||
    normalizedCity.includes('seville') ||
    normalizedCountry.includes('spain')
  ) {
    return COUNTRY_IMAGE_MAP['spain-visa'];
  }
  if (normalizedCity.includes('amsterdam') || normalizedCountry.includes('netherlands')) {
    return COUNTRY_IMAGE_MAP['netherlands-visa'];
  }
  if (normalizedCity.includes('lisbon') || normalizedCity.includes('porto') || normalizedCountry.includes('portugal')) {
    return COUNTRY_IMAGE_MAP['portugal-visa'];
  }
  if (normalizedCity.includes('vienna') || normalizedCity.includes('salzburg') || normalizedCountry.includes('austria')) {
    return COUNTRY_IMAGE_MAP['austria-visa'];
  }
  if (normalizedCity.includes('brussels') || normalizedCity.includes('bruges') || normalizedCountry.includes('belgium')) {
    return COUNTRY_IMAGE_MAP['belgium-visa'];
  }
  if (normalizedCity.includes('stockholm') || normalizedCity.includes('gothenburg') || normalizedCountry.includes('sweden')) {
    return COUNTRY_IMAGE_MAP['sweden-visa'];
  }
  if (normalizedCity.includes('oslo') || normalizedCity.includes('bergen') || normalizedCity.includes('troms') || normalizedCountry.includes('norway')) {
    return COUNTRY_IMAGE_MAP['norway-visa'];
  }
  if (normalizedCity.includes('copenhagen') || normalizedCountry.includes('denmark')) {
    return COUNTRY_IMAGE_MAP['denmark-visa'];
  }
  if (normalizedCity.includes('helsinki') || normalizedCity.includes('rovaniemi') || normalizedCountry.includes('finland')) {
    return COUNTRY_IMAGE_MAP['finland-visa'];
  }
  if (normalizedCity.includes('prague') || normalizedCountry.includes('czech')) {
    return COUNTRY_IMAGE_MAP['czech-republic-visa'];
  }
  if (normalizedCity.includes('warsaw') || normalizedCity.includes('krak') || normalizedCountry.includes('poland')) {
    return COUNTRY_IMAGE_MAP['poland-visa'];
  }
  if (normalizedCity.includes('dhaka') || normalizedCity.includes('sylhet') || normalizedCountry.includes('bangladesh')) {
    return COUNTRY_IMAGE_MAP.bangladesh;
  }
  if (normalizedCity.includes('phnom penh') || normalizedCity.includes('siem reap') || normalizedCountry.includes('cambodia')) {
    return COUNTRY_IMAGE_MAP.cambodia;
  }
  if (normalizedCity.includes('manila') || normalizedCity.includes('cebu') || normalizedCountry.includes('philippines')) {
    return COUNTRY_IMAGE_MAP.philippines;
  }
  if (normalizedCity.includes('rome') || normalizedCity.includes('milan') || normalizedCountry.includes('italy')) {
    return COUNTRY_IMAGE_MAP['italy-visa'];
  }
  if (normalizedCity.includes('zurich') || normalizedCity.includes('geneva') || normalizedCountry.includes('switzerland')) {
    return COUNTRY_IMAGE_MAP['switzerland-visa'];
  }
  if (normalizedCity.includes('athens') || normalizedCity.includes('santorini') || normalizedCountry.includes('greece')) {
    return COUNTRY_IMAGE_MAP['greece-visa'];
  }
  if (
    normalizedCity.includes('harare') ||
    normalizedCity.includes('victoria falls') ||
    normalizedCountry.includes('zimbabwe')
  ) {
    return COUNTRY_IMAGE_MAP['zimbabwe-visa'];
  }
  if (normalizedCity.includes('new york') || normalizedCountry.includes('united states')) {
    return COUNTRY_IMAGE_MAP['usa-visa'];
  }
  return CONCIERGE_HERO_IMAGES.hotels;
}

const THEME_PALETTES: Record<string, { bg: string }> = {
  'skyline-emerald': { bg: 'from-[#162636] to-[#174868]' },
  'amber-horizon': { bg: 'from-[#162636] to-[#23415F]' },
  'emerald-coast': { bg: 'from-[#0E3149] to-[#1B576E]' },
  'sky-modern': { bg: 'from-[#162636] to-[#1E507B]' },
  'sakura-navy': { bg: 'from-[#162636] to-[#24385B]' },
  'alpine-navy': { bg: 'from-[#0B2038] to-[#1F4A73]' },
  'royal-navy': { bg: 'from-[#162636] to-[#193D66]' },
  'schengen-gold': { bg: 'from-[#162636] to-[#1D436D]' },
  'crimson-navy': { bg: 'from-[#162636] to-[#283B5E]' },
};

export const EditorialHeroBackdrop = React.memo(function EditorialHeroBackdrop({
  imageSrc,
  alt,
  scrimClass = 'from-[#0D1822]/92 via-[#121F2C]/78 to-[#0B213B]/62',
}: {
  imageSrc: string;
  alt: string;
  scrimClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {!failed && (
        <img
          src={imageSrc}
          alt={alt}
          width={1280}
          height={714}
          sizes="100vw"
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
        />
      )}
      <div className={`absolute inset-0 bg-gradient-to-r ${scrimClass}`} />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0D1822]/80 to-transparent" />
    </div>
  );
});

export const DestinationArtwork = React.memo(function DestinationArtwork({
  slug,
  imageUrl,
  theme,
  label,
  subtitle,
  className = '',
  priority = false,
  compact = false,
}: DestinationVisualProps) {
  const palette = THEME_PALETTES[theme] || THEME_PALETTES['royal-navy'];
  const resolvedImage = imageUrl || (slug ? COUNTRY_IMAGE_MAP[slug] : undefined);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedImage]);

  const showPhoto = Boolean(resolvedImage) && !imgFailed;
  const isoCode = slug ? getDestinationIsoCode(slug, label) : label.slice(0, 2).toUpperCase();

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${palette.bg} text-white ${className}`}>
      {showPhoto ? (
        <>
          <img
            src={resolvedImage}
            alt={`${label}${subtitle ? ` — ${subtitle}` : ''} travel destination photograph`}
            width={880}
            height={657}
            sizes={compact ? '64px' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : undefined}
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <div
            className={`absolute inset-0 bg-gradient-to-t ${
              compact
                ? 'from-[#071629]/35 via-transparent to-transparent'
                : 'from-[#071629]/90 via-[#071629]/28 to-transparent'
            }`}
          />
        </>
      ) : compact ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-xs font-semibold tracking-wider text-[#DEC17E]">{isoCode}</span>
        </div>
      ) : (
        <div className="absolute inset-0 flex items-start justify-between p-4">
          <span className="font-mono text-[11px] font-semibold tracking-widest text-[#DEC17E]/90">
            {isoCode}
          </span>
          <span className="font-mono text-[10px] tracking-wider uppercase text-slate-300/75">
            Country Dossier
          </span>
        </div>
      )}
      {!compact && (
        <div className="absolute bottom-3.5 left-4 right-4">
          <div className="text-base sm:text-lg font-display font-semibold tracking-tight text-white drop-shadow-xs">
            {label}
          </div>
          {subtitle && (
            <div className="text-xs text-slate-200/90 truncate mt-0.5">{subtitle}</div>
          )}
        </div>
      )}
    </div>
  );
});

export const UmrahSanctuaryArtwork = React.memo(function UmrahSanctuaryArtwork({
  city,
  className = '',
}: {
  city: 'Makkah' | 'Madinah';
  className?: string;
}) {
  const isMakkah = city === 'Makkah';
  const [failed, setFailed] = useState(false);
  const src = isMakkah ? CONCIERGE_HERO_IMAGES.umrahMakkah : CONCIERGE_HERO_IMAGES.umrahMadinah;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#121F2C] via-[#162636] to-[#1A4675] text-white ${className}`}
      role="img"
      aria-label={`${city} sanctuary architectural photograph`}
    >
      {!failed && (
        <img
          src={src}
          alt={
            isMakkah
              ? 'Masjid al-Haram and Makkah Royal Clock Tower at twilight'
              : 'Masjid an-Nabawi Green Dome and courtyard shading umbrellas in Madinah'
          }
          width={1024}
          height={576}
          sizes="(max-width: 768px) 100vw, 50vw"
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#071629]/90 via-[#071629]/35 to-[#071629]/10" />
      <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
        <div>
          <div className="text-[11px] font-medium text-[#DEC17E]">
            {isMakkah ? 'Masjid al-Haram' : 'Masjid an-Nabawi'}
          </div>
          <div className="text-sm sm:text-base font-display font-semibold text-white">
            {isMakkah ? 'Makkah al-Mukarramah' : 'Madinah al-Munawwarah'}
          </div>
        </div>
        <span className="text-[11px] text-slate-200/90 font-mono whitespace-nowrap">
          {isMakkah ? '0m–950m' : 'Steps–600m'}
        </span>
      </div>
    </div>
  );
});
