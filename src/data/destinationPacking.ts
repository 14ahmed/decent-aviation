import type { DestinationData } from '../types/travel.ts';

export type ClimateProfileId =
  | 'tropical_monsoon'
  | 'arid_sun'
  | 'temperate_maritime'
  | 'continental_alpine'
  | 'nordic_cold'
  | 'safari_savannah';

export type ActivityTypeId =
  | 'sightseeing'
  | 'beach_island'
  | 'mountain_trek'
  | 'business'
  | 'safari_wildlife'
  | 'family_resort';

export interface ClimateOption {
  id: ClimateProfileId;
  label: string;
  summary: string;
}

export interface ActivityOption {
  id: ActivityTypeId;
  label: string;
}

export type PackingCategory =
  | 'Climate & Apparel'
  | 'Activity Gear'
  | 'Electronics & Power'
  | 'Pre-Departure & Entry Prep';

export interface PackingChecklistItem {
  id: string;
  category: PackingCategory;
  label: string;
  reason: string;
}

export const CLIMATE_OPTIONS: ClimateOption[] = [
  {
    id: 'tropical_monsoon',
    label: 'Tropical & Monsoon',
    summary: 'Warm humidity with sudden tropical showers; prioritize breathable fabrics and rain protection.',
  },
  {
    id: 'temperate_maritime',
    label: 'Temperate & Coastal',
    summary: 'Mild days with changeable breezes or light rain; pack modular layers and walking shoes.',
  },
  {
    id: 'continental_alpine',
    label: 'Four-Season & Alpine',
    summary: 'Noticeable temperature swings or crisp mountain evenings; pack insulating mid-layers and shells.',
  },
  {
    id: 'nordic_cold',
    label: 'Nordic & Sub-Zero',
    summary: 'Cold coastal winds or Arctic snow conditions; thermal base layers and insulated outerwear are key.',
  },
  {
    id: 'arid_sun',
    label: 'Arid & Desert Sun',
    summary: 'High UV exposure by day and cooler evenings; focus on sun protection and light modest layers.',
  },
  {
    id: 'safari_savannah',
    label: 'Savannah & Highland',
    summary: 'Crisp early-morning game drives warming into sunny afternoons; pack neutral breathable layers.',
  },
];

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  { id: 'sightseeing', label: 'City & Cultural Sightseeing' },
  { id: 'beach_island', label: 'Beach & Island Leisure' },
  { id: 'mountain_trek', label: 'Mountain & Outdoor Trek' },
  { id: 'family_resort', label: 'Family & Resort Holiday' },
  { id: 'business', label: 'Business & Trade Travel' },
  { id: 'safari_wildlife', label: 'Safari & Wildlife' },
];

export function getDestinationClimateProfile(dest: DestinationData): ClimateProfileId {
  const slug = dest.slug;
  if (
    ['malaysia', 'thailand', 'indonesia', 'singapore', 'sri-lanka', 'bangladesh', 'vietnam', 'cambodia', 'philippines', 'maldives'].includes(
      slug
    )
  ) {
    return 'tropical_monsoon';
  }
  if (['bahrain-visa', 'egypt-visa', 'morocco-visa'].includes(slug)) {
    return 'arid_sun';
  }
  if (['sweden-visa', 'norway-visa', 'finland-visa'].includes(slug)) {
    return 'nordic_cold';
  }
  if (['south-africa-visa', 'kenya-visa', 'zimbabwe-visa'].includes(slug)) {
    return 'safari_savannah';
  }
  if (
    ['switzerland-visa', 'austria-visa', 'germany-visa', 'canada-visa', 'nepal', 'japan', 'south-korea', 'china', 'czech-republic-visa', 'poland-visa', 'turkey-visa', 'azerbaijan-visa', 'usa-visa'].includes(
      slug
    )
  ) {
    return 'continental_alpine';
  }
  return 'temperate_maritime';
}

export function getDefaultActivityType(dest: DestinationData): ActivityTypeId {
  const slug = dest.slug;
  if (['maldives', 'indonesia', 'philippines', 'greece-visa'].includes(slug)) {
    return 'beach_island';
  }
  if (['south-africa-visa', 'kenya-visa', 'zimbabwe-visa'].includes(slug)) {
    return 'safari_wildlife';
  }
  if (['nepal', 'switzerland-visa', 'new-zealand-visa', 'norway-visa', 'austria-visa'].includes(slug)) {
    return 'mountain_trek';
  }
  if (['singapore', 'bahrain-visa', 'hong-kong', 'china'].includes(slug)) {
    return 'business';
  }
  if (['malaysia', 'thailand', 'australia-visa', 'usa-visa'].includes(slug)) {
    return 'family_resort';
  }
  return 'sightseeing';
}

export function getRecommendedActivities(dest: DestinationData): ActivityTypeId[] {
  const primary = getDefaultActivityType(dest);
  const all: ActivityTypeId[] = ['sightseeing', 'beach_island', 'mountain_trek', 'family_resort', 'business', 'safari_wildlife'];
  return [primary, ...all.filter((id) => id !== primary)];
}

export function getPlugSpec(dest: DestinationData): {
  plugTypes: string;
  voltage: string;
  note: string;
} {
  const slug = dest.slug;
  if (['uk-visa', 'malaysia', 'singapore', 'hong-kong', 'bahrain-visa', 'kenya-visa', 'zimbabwe-visa'].includes(slug)) {
    return {
      plugTypes: 'Type G (3 rectangular pins)',
      voltage: '230V / 50Hz',
      note: 'UK-style 3-pin outlets; bring a universal adapter if departing from US/EU.',
    };
  }
  if (['usa-visa', 'canada-visa'].includes(slug)) {
    return {
      plugTypes: 'Type A & B (flat prongs)',
      voltage: '120V / 60Hz',
      note: 'Confirm hair dryers or grooming tools support dual voltage (100–240V).',
    };
  }
  if (slug === 'japan') {
    return {
      plugTypes: 'Type A & B (unpolarized flat pins)',
      voltage: '100V / 50–60Hz',
      note: 'Most Type A 2-pin adapters fit; 3-prong laptop plugs need a 3-to-2 adapter.',
    };
  }
  if (['australia-visa', 'new-zealand-visa'].includes(slug)) {
    return {
      plugTypes: 'Type I (angled flat pins)',
      voltage: '230V / 50Hz',
      note: 'Distinct angled 3-pin sockets across Australia and New Zealand.',
    };
  }
  if (slug === 'china') {
    return {
      plugTypes: 'Type A, C & I',
      voltage: '220V / 50Hz',
      note: 'A universal multi-pin adapter covers hotel sockets nationwide.',
    };
  }
  if (['thailand', 'vietnam', 'philippines', 'cambodia'].includes(slug)) {
    return {
      plugTypes: 'Type A, B & C (hybrid sockets)',
      voltage: '220V / 50–60Hz',
      note: 'Universal adapter recommended for varying hotel socket standards.',
    };
  }
  if (['sri-lanka', 'nepal', 'bangladesh', 'south-africa-visa'].includes(slug)) {
    return {
      plugTypes: 'Type D, M & G (round/3-pin)',
      voltage: '230V / 50Hz',
      note: 'Carry a multi-country adapter supporting Type D/M round pins.',
    };
  }
  if (slug === 'maldives') {
    return {
      plugTypes: 'Type G & Type D (resort universal)',
      voltage: '230V / 50Hz',
      note: 'Most resorts use Type G UK-style sockets; a universal adapter helps on liveaboards.',
    };
  }
  return {
    plugTypes: 'Type C / F (Europlug 2-pin)',
    voltage: '230V / 50Hz',
    note: 'Standard continental 2-pin round sockets across Europe & MENA.',
  };
}

export function buildPackingPrepItems(
  dest: DestinationData,
  climate: ClimateProfileId,
  activity: ActivityTypeId
): PackingChecklistItem[] {
  const plug = getPlugSpec(dest);
  const primaryAirport = dest.flightInfo.arrivalAirports[0];

  const climateItems: Record<ClimateProfileId, PackingChecklistItem[]> = {
    tropical_monsoon: [
      {
        id: 'cl-trop-1',
        category: 'Climate & Apparel',
        label: 'Breathable cotton or moisture-wicking linen tops',
        reason: `Suited to warm tropical humidity in ${dest.name}.`,
      },
      {
        id: 'cl-trop-2',
        category: 'Climate & Apparel',
        label: 'Packable waterproof poncho or compact travel umbrella',
        reason: 'Protects against sudden afternoon tropical downpours.',
      },
      {
        id: 'cl-trop-3',
        category: 'Climate & Apparel',
        label: 'Light cardigan or shawl for heavily air-conditioned interiors',
        reason: 'Malls, trains, and airport lounges are often kept briskly chilled.',
      },
      {
        id: 'cl-trop-4',
        category: 'Climate & Apparel',
        label: 'Quick-dry footwear & insect-repellent wipes',
        reason: 'Ideal for humid evenings, markets, and waterfront walks.',
      },
    ],
    temperate_maritime: [
      {
        id: 'cl-temp-1',
        category: 'Climate & Apparel',
        label: 'Layered tees, light knitwear & breathable overshirt',
        reason: `Adapts smoothly to shifting coastal and urban temperatures in ${dest.name}.`,
      },
      {
        id: 'cl-temp-2',
        category: 'Climate & Apparel',
        label: 'Windproof water-resistant trench or shell jacket',
        reason: 'Protects against passing coastal showers and evening breezes.',
      },
      {
        id: 'cl-temp-3',
        category: 'Climate & Apparel',
        label: 'Cushioned all-day walking shoes (broken in)',
        reason: 'Essential for cobblestone streets, transit stations, and city loops.',
      },
      {
        id: 'cl-temp-4',
        category: 'Climate & Apparel',
        label: 'Compact folding umbrella & polarized sunglasses',
        reason: 'Covers bright midday sun and unpredictable afternoon mist.',
      },
    ],
    continental_alpine: [
      {
        id: 'cl-cont-1',
        category: 'Climate & Apparel',
        label: 'Insulating fleece or packable down mid-layer',
        reason: `Keeps you warm during crisp ${dest.name} mornings and high-altitude excursions.`,
      },
      {
        id: 'cl-cont-2',
        category: 'Climate & Apparel',
        label: 'Weatherproof outer shell + thermal socks',
        reason: 'Blocks alpine wind and cold rain during multi-stop rail or road days.',
      },
      {
        id: 'cl-cont-3',
        category: 'Climate & Apparel',
        label: 'Breathable base layers & scarf/gloves (seasonal)',
        reason: 'Easy to layer up or peel off as indoor heating transitions to outdoor chill.',
      },
      {
        id: 'cl-cont-4',
        category: 'Climate & Apparel',
        label: 'Lip balm & rich travel moisturizer',
        reason: 'Counters dry mountain air and long-haul cabin humidity drops.',
      },
    ],
    nordic_cold: [
      {
        id: 'cl-nord-1',
        category: 'Climate & Apparel',
        label: 'Merino wool thermal base tops & leggings',
        reason: `Core warmth essential for sub-zero temperatures and coastal winds in ${dest.name}.`,
      },
      {
        id: 'cl-nord-2',
        category: 'Climate & Apparel',
        label: 'Insulated windproof parka, beanie & thermal gloves',
        reason: 'Protects extremities during evening aurora tours or fjord decks.',
      },
      {
        id: 'cl-nord-3',
        category: 'Climate & Apparel',
        label: 'Waterproof insulated boots with high-traction soles',
        reason: 'Prevents slips on icy city sidewalks and snow-packed trails.',
      },
      {
        id: 'cl-nord-4',
        category: 'Climate & Apparel',
        label: 'Reusable hand warmers & UV eye protection',
        reason: 'Snow glare and prolonged outdoor winter viewing drain body heat fast.',
      },
    ],
    arid_sun: [
      {
        id: 'cl-arid-1',
        category: 'Climate & Apparel',
        label: 'Loose-fitting UV-protective shirts & breathable trousers',
        reason: `Reflects strong daytime desert sun while respecting local attire norms in ${dest.name}.`,
      },
      {
        id: 'cl-arid-2',
        category: 'Climate & Apparel',
        label: 'Wide-brim sun hat, UV400 sunglasses & SPF 50+ sunscreen',
        reason: 'Critical protection for open archaeological sites, medinas, and boat decks.',
      },
      {
        id: 'cl-arid-3',
        category: 'Climate & Apparel',
        label: 'Lightweight evening jacket or wrap',
        reason: 'Desert and coastal areas cool noticeably after sunset.',
      },
      {
        id: 'cl-arid-4',
        category: 'Climate & Apparel',
        label: 'Refillable insulated water bottle & electrolyte sachets',
        reason: 'Maintains hydration in dry daytime heat.',
      },
    ],
    safari_savannah: [
      {
        id: 'cl-saf-1',
        category: 'Climate & Apparel',
        label: 'Neutral khaki, olive & beige layering shirts & trousers',
        reason: `Blends into bush surroundings without attracting tsetse flies in ${dest.name}.`,
      },
      {
        id: 'cl-saf-2',
        category: 'Climate & Apparel',
        label: 'Warm windproof fleece for 05:30 AM open-vehicle drives',
        reason: 'Early dawn game drives are brisk before mid-morning warmth arrives.',
      },
      {
        id: 'cl-saf-3',
        category: 'Climate & Apparel',
        label: 'Dust-resistant closed shoes & breathable buff/scarf',
        reason: 'Protects against unpaved savannah dust tracks and bush walks.',
      },
      {
        id: 'cl-saf-4',
        category: 'Climate & Apparel',
        label: 'Insect repellent (DEET/Picaridin) & broad-spectrum SPF',
        reason: 'Recommended for dusk campfires and daytime savannah sun.',
      },
    ],
  };

  const activityItems: Record<ActivityTypeId, PackingChecklistItem[]> = {
    sightseeing: [
      {
        id: 'act-sight-1',
        category: 'Activity Gear',
        label: 'Anti-theft cross-body daypack (15–20L)',
        reason: 'Holds water, guidebook, tickets, and jacket through crowded landmarks.',
      },
      {
        id: 'act-sight-2',
        category: 'Activity Gear',
        label: 'Modest shoulder/knee cover for temples, mosques & cathedrals',
        reason: `Ensures smooth entry across heritage sites in ${dest.name}.`,
      },
      {
        id: 'act-sight-3',
        category: 'Activity Gear',
        label: 'Offline museum / timed-entry QR passes saved locally',
        reason: 'Avoids cellular dead-zone delays at major monument gates.',
      },
    ],
    beach_island: [
      {
        id: 'act-beach-1',
        category: 'Activity Gear',
        label: 'Reef-safe SPF 50+ sunscreen, rash guard & polarised sunglasses',
        reason: 'Protects marine coral ecosystems and prevents glare burns on water.',
      },
      {
        id: 'act-beach-2',
        category: 'Activity Gear',
        label: 'Waterproof phone pouch & 10L dry bag',
        reason: 'Keeps electronics and dry clothes safe on ferries and speedboat hops.',
      },
      {
        id: 'act-beach-3',
        category: 'Activity Gear',
        label: 'Microfiber quick-dry towel & water shoes',
        reason: 'Compact for island excursions, rocky coves, and reef wading.',
      },
    ],
    mountain_trek: [
      {
        id: 'act-trek-1',
        category: 'Activity Gear',
        label: 'Supportive hiking boots & blister-prevention plasters',
        reason: 'Essential grip for uneven alpine paths and scenic staircases.',
      },
      {
        id: 'act-trek-2',
        category: 'Activity Gear',
        label: '25L ergonomic daypack with rain cover & hydration flask',
        reason: 'Keeps snacks, spare thermal layer, and rain gear dry on ridgelines.',
      },
      {
        id: 'act-trek-3',
        category: 'Activity Gear',
        label: 'Compact headlamp & trekking poles (foldable)',
        reason: 'Useful for sunrise viewpoints, cable-car descents, and steep trails.',
      },
    ],
    family_resort: [
      {
        id: 'act-fam-1',
        category: 'Activity Gear',
        label: 'Kids’ sun hats, swim vests & comfort travel blanket',
        reason: 'Makes flights, resort pools, and long transfers stress-free for children.',
      },
      {
        id: 'act-fam-2',
        category: 'Activity Gear',
        label: 'Compact travel first-aid kit & paediatric motion-sickness bands',
        reason: 'Handy for ferry rides, mountain roads, and minor scrapes.',
      },
      {
        id: 'act-fam-3',
        category: 'Activity Gear',
        label: 'Zip-top dry organizers & spare day clothes in carry-on',
        reason: 'Protects family essentials in case checked bags are delayed.',
      },
    ],
    business: [
      {
        id: 'act-biz-1',
        category: 'Activity Gear',
        label: 'Wrinkle-resistant blazer, dress shoes & garment folder',
        reason: 'Arrives meeting-ready straight from long-haul flights.',
      },
      {
        id: 'act-biz-2',
        category: 'Activity Gear',
        label: 'Laptop sleeve, presentation dongle & noise-cancelling earbuds',
        reason: 'Supports lounge productivity and smooth boardroom setups.',
      },
      {
        id: 'act-biz-3',
        category: 'Activity Gear',
        label: 'Printed invitation letter & physical business cards',
        reason: 'Helpful at immigration desks and regional trade meetings.',
      },
    ],
    safari_wildlife: [
      {
        id: 'act-saf-1',
        category: 'Activity Gear',
        label: 'Compact 8x42 binoculars & zoom lens cleaning cloth',
        reason: 'Brings distant wildlife sightings and birdlife into crisp focus.',
      },
      {
        id: 'act-saf-2',
        category: 'Activity Gear',
        label: 'Soft-sided duffel bag (no hard-shell suitcases)',
        reason: 'Required for bush aircraft weight limits and 4x4 safari racks.',
      },
      {
        id: 'act-saf-3',
        category: 'Activity Gear',
        label: 'Dust-sealed camera pouch & spare high-capacity SD cards',
        reason: 'Protects optics on unpaved game-drive trails.',
      },
    ],
  };

  const electronicsItems: PackingChecklistItem[] = [
    {
      id: 'elec-plug',
      category: 'Electronics & Power',
      label: `${plug.plugTypes} travel adapter (${plug.voltage})`,
      reason: plug.note,
    },
    {
      id: 'elec-bank',
      category: 'Electronics & Power',
      label: '10,000–20,000 mAh power bank (carry-on luggage only)',
      reason: 'Lithium power banks are strictly prohibited in checked baggage worldwide.',
    },
    {
      id: 'elec-esim',
      category: 'Electronics & Power',
      label: `Unlocked phone / travel eSIM & offline maps for ${dest.capital}`,
      reason: `Ensures instant ride-hailing and navigation upon landing at ${primaryAirport?.code || dest.capital}.`,
    },
  ];

  const prepItems: PackingChecklistItem[] = [
    {
      id: 'prep-portal',
      category: 'Pre-Departure & Entry Prep',
      label: `Verify entry & digital arrival forms (${dest.visaInfo.officialPortalName})`,
      reason: 'Confirm passport 6-month validity and printed hotel/return-flight confirmations.',
    },
    {
      id: 'prep-currency',
      category: 'Pre-Departure & Entry Prep',
      label: `Notify bank & prepare ${dest.currency} spending mix`,
      reason: 'Carry a multi-currency card plus small local notes for taxis and markets.',
    },
    {
      id: 'prep-culture',
      category: 'Pre-Departure & Entry Prep',
      label: 'Review local etiquette & transit pass setup',
      reason: `${dest.travelGuide.culturalInfo}`,
    },
    {
      id: 'prep-checkin',
      category: 'Pre-Departure & Entry Prep',
      label: `Save airport arrival transfer plan from ${primaryAirport ? `${primaryAirport.city} (${primaryAirport.code})` : dest.capital}`,
      reason: dest.travelGuide.localTransport,
    },
  ];

  return [
    ...climateItems[climate],
    ...activityItems[activity],
    ...electronicsItems,
    ...prepItems,
  ];
}
