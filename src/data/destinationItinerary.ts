import { geoDistance } from 'd3';
import type { DestinationData } from '../types/travel.ts';
import { AIRPORT_COORDINATES, DESTINATION_GEO_MAP } from './destinationGeo.ts';

export type ItineraryDurationId = '5d' | '7d' | '10d';

export interface ItineraryDayStop {
  day: number;
  dayLabel: string;
  title: string;
  locationLabel: string;
  coordinates: [number, number]; // [lng, lat]
  kind: 'arrival' | 'explore' | 'transfer' | 'departure';
  airportCode?: string;
  transitFromPrev?: {
    mode: string;
    distanceKm: number;
  };
  stayArea: string;
  highlights: string[];
  guidanceNote: string;
}

export interface ProposedItineraryPlan {
  id: ItineraryDurationId;
  label: string;
  subtitle: string;
  totalDays: number;
  days: ItineraryDayStop[];
  totalDistanceKm: number;
}

function calcDistanceKm(a: [number, number], b: [number, number]): number {
  const radians = geoDistance(a, b);
  return Math.round(radians * 6371);
}

function inferTransitMode(distanceKm: number, dest: DestinationData): string {
  if (distanceKm <= 25) return 'Airport Express / Urban Transfer';
  if (distanceKm <= 160) {
    if (dest.region === 'schengen' || dest.slug === 'japan' || dest.slug === 'uk-visa') {
      return 'High-Speed Rail / Coach';
    }
    if (dest.slug === 'maldives') return 'Speedboat / Seaplane Transfer';
    return 'Private Chauffeur / Regional Transit';
  }
  if (dest.region === 'schengen' && distanceKm <= 500) {
    return 'Intercity High-Speed Rail';
  }
  return 'Domestic Air Hop';
}

function jitterIfSame(
  coords: [number, number],
  prevCoords: [number, number] | undefined,
  offsetIndex: number
): [number, number] {
  if (!prevCoords) return coords;
  const dist = calcDistanceKm(coords, prevCoords);
  if (dist >= 8) return coords;
  const angles = [0.6, 2.2, 3.8, 5.2];
  const angle = angles[offsetIndex % angles.length];
  return [
    Number((coords[0] + Math.cos(angle) * 0.18).toFixed(4)),
    Number((coords[1] + Math.sin(angle) * 0.14).toFixed(4)),
  ];
}

export function buildProposedItineraries(dest: DestinationData): ProposedItineraryPlan[] {
  const geo = DESTINATION_GEO_MAP[dest.slug];
  const fallbackCoords: [number, number] = geo?.coordinates ?? [0, 0];
  const airportPois = (geo?.pois ?? []).filter((p) => p.kind === 'airport');
  const landmarkPois = (geo?.pois ?? []).filter((p) => p.kind === 'landmark');

  const primaryAirport = dest.flightInfo.arrivalAirports[0];
  const secondaryAirport = dest.flightInfo.arrivalAirports[1] ?? primaryAirport;
  const thirdAirport = dest.flightInfo.arrivalAirports[2] ?? secondaryAirport;

  const primaryAirportCoords: [number, number] =
    (primaryAirport && AIRPORT_COORDINATES[primaryAirport.code]) ||
    airportPois[0]?.coordinates ||
    fallbackCoords;

  const secondaryAirportCoords: [number, number] =
    (secondaryAirport && AIRPORT_COORDINATES[secondaryAirport.code]) ||
    airportPois[1]?.coordinates ||
    landmarkPois[1]?.coordinates ||
    primaryAirportCoords;

  const thirdAirportCoords: [number, number] =
    (thirdAirport && AIRPORT_COORDINATES[thirdAirport.code]) ||
    airportPois[2]?.coordinates ||
    secondaryAirportCoords;

  const landmark1 = landmarkPois[0] ?? {
    name: dest.travelGuide.attractions[0] || `${dest.capital} Historic Quarter`,
    coordinates: jitterIfSame(fallbackCoords, primaryAirportCoords, 0),
    note: `Flagship ${dest.name} cultural highlight`,
  };

  const landmark2 = landmarkPois[1] ?? {
    name: dest.travelGuide.attractions[1] || `${dest.name} Regional Excursion`,
    coordinates: secondaryAirportCoords,
    note: `Signature scenic excursion in ${dest.name}`,
  };

  const city1 = dest.accommodationInfo.popularCities[0] || dest.capital;
  const city2 = dest.accommodationInfo.popularCities[1] || city1;
  const city3 = dest.accommodationInfo.popularCities[2] || city2;

  const attr0 = dest.travelGuide.attractions[0] || landmark1.name;
  const attr1 = dest.travelGuide.attractions[1] || landmark2.name;
  const attr2 = dest.travelGuide.attractions[2] || `${dest.capital} Old Quarter & Markets`;
  const attr3 = dest.travelGuide.attractions[3] || `Scenic Promenade & Local Dining`;
  const tip0 = dest.travelGuide.travelTips[0] || dest.travelGuide.culturalInfo;
  const tip1 = dest.travelGuide.travelTips[1] || dest.travelGuide.localTransport;

  const makeDays = (duration: ItineraryDurationId): ItineraryDayStop[] => {
    const rawStops: Omit<ItineraryDayStop, 'transitFromPrev'>[] =
      duration === '5d'
        ? [
            {
              day: 1,
              dayLabel: 'Day 1',
              title: `Arrive in ${primaryAirport?.city || dest.capital}`,
              locationLabel: primaryAirport ? `${primaryAirport.city} (${primaryAirport.code})` : dest.capital,
              coordinates: primaryAirportCoords,
              kind: 'arrival',
              airportCode: primaryAirport?.code,
              stayArea: city1,
              highlights: [
                `Land at ${primaryAirport?.name || `${dest.capital} Intl`} and clear immigration`,
                `Transfer to hotel in ${city1} for check-in and evening orientation`,
              ],
              guidanceNote: tip0,
            },
            {
              day: 2,
              dayLabel: 'Day 2',
              title: landmark1.name,
              locationLabel: dest.capital,
              coordinates: jitterIfSame(landmark1.coordinates, primaryAirportCoords, 0),
              kind: 'explore',
              stayArea: city1,
              highlights: [attr0, attr2],
              guidanceNote: dest.travelGuide.localTransport,
            },
            {
              day: 3,
              dayLabel: 'Day 3',
              title: `Transit & Explore ${city2}`,
              locationLabel: landmark2.name,
              coordinates: jitterIfSame(landmark2.coordinates, landmark1.coordinates, 1),
              kind: 'transfer',
              stayArea: city2,
              highlights: [attr1, `Afternoon check-in around ${city2}`],
              guidanceNote: landmark2.note,
            },
            {
              day: 4,
              dayLabel: 'Day 4',
              title: `${dest.name} Heritage & Leisure`,
              locationLabel: city2,
              coordinates: jitterIfSame(
                secondaryAirportCoords,
                landmark2.coordinates,
                2
              ),
              kind: 'explore',
              stayArea: city2,
              highlights: [attr3, 'Local culinary walk & curated shopping district'],
              guidanceNote: dest.travelGuide.culturalInfo,
            },
            {
              day: 5,
              dayLabel: 'Day 5',
              title: `Departure from ${secondaryAirport?.city || dest.capital}`,
              locationLabel: secondaryAirport ? `${secondaryAirport.city} (${secondaryAirport.code})` : dest.capital,
              coordinates: secondaryAirportCoords,
              kind: 'departure',
              airportCode: secondaryAirport?.code,
              stayArea: 'Outbound International Flight',
              highlights: [
                `Morning hotel check-out and airport transfer`,
                `Depart ${secondaryAirport?.code || primaryAirport?.code || dest.capital} for onward journey`,
              ],
              guidanceNote: tip1,
            },
          ]
        : duration === '7d'
        ? [
            {
              day: 1,
              dayLabel: 'Day 1',
              title: `Arrival at ${primaryAirport?.city || dest.capital}`,
              locationLabel: primaryAirport ? `${primaryAirport.city} (${primaryAirport.code})` : dest.capital,
              coordinates: primaryAirportCoords,
              kind: 'arrival',
              airportCode: primaryAirport?.code,
              stayArea: city1,
              highlights: [
                `Touchdown at ${primaryAirport?.name || dest.capital}`,
                `Private or rail transfer to ${city1} hotel`,
              ],
              guidanceNote: tip0,
            },
            {
              day: 2,
              dayLabel: 'Day 2',
              title: landmark1.name,
              locationLabel: dest.capital,
              coordinates: jitterIfSame(landmark1.coordinates, primaryAirportCoords, 0),
              kind: 'explore',
              stayArea: city1,
              highlights: [attr0, `Guided walk through central ${dest.capital}`],
              guidanceNote: dest.travelGuide.localTransport,
            },
            {
              day: 3,
              dayLabel: 'Day 3',
              title: `${dest.capital} Cultural & Civic Circuit`,
              locationLabel: city1,
              coordinates: jitterIfSame(fallbackCoords, landmark1.coordinates, 1),
              kind: 'explore',
              stayArea: city1,
              highlights: [attr2, dest.travelGuide.culturalInfo],
              guidanceNote: tip1,
            },
            {
              day: 4,
              dayLabel: 'Day 4',
              title: `Intercity Link to ${city2}`,
              locationLabel: landmark2.name,
              coordinates: jitterIfSame(landmark2.coordinates, fallbackCoords, 2),
              kind: 'transfer',
              stayArea: city2,
              highlights: [
                `Scenic rail or domestic hop toward ${city2}`,
                `Sunset arrival & landmark orientation`,
              ],
              guidanceNote: landmark2.note,
            },
            {
              day: 5,
              dayLabel: 'Day 5',
              title: `${attr1} Full-Day Excursion`,
              locationLabel: city2,
              coordinates: jitterIfSame(secondaryAirportCoords, landmark2.coordinates, 3),
              kind: 'explore',
              stayArea: city2,
              highlights: [attr1, attr3],
              guidanceNote: dest.travelGuide.weather,
            },
            {
              day: 6,
              dayLabel: 'Day 6',
              title: `Regional Gateway & Leisure in ${city3}`,
              locationLabel: thirdAirport ? `${thirdAirport.city}` : city3,
              coordinates: jitterIfSame(thirdAirportCoords, secondaryAirportCoords, 0),
              kind: 'explore',
              stayArea: city3,
              highlights: [
                `Explore ${city3} waterfront & artisan quarters`,
                `Farewell dinner and luggage prep`,
              ],
              guidanceNote: dest.accommodationInfo.guidance,
            },
            {
              day: 7,
              dayLabel: 'Day 7',
              title: `International Departure (${secondaryAirport?.code || primaryAirport?.code || ''})`,
              locationLabel: primaryAirport ? `${primaryAirport.city} (${primaryAirport.code})` : dest.capital,
              coordinates: primaryAirportCoords,
              kind: 'departure',
              airportCode: primaryAirport?.code,
              stayArea: 'Outbound International Flight',
              highlights: [
                `Transfer to ${primaryAirport?.name || dest.capital} 3 hours prior to departure`,
                `Tax refund & international boarding`,
              ],
              guidanceNote: 'Verify baggage allowances for any connecting segments.',
            },
          ]
        : [
            {
              day: 1,
              dayLabel: 'Day 1',
              title: `Arrive ${primaryAirport?.city || dest.capital}`,
              locationLabel: primaryAirport ? `${primaryAirport.city} (${primaryAirport.code})` : dest.capital,
              coordinates: primaryAirportCoords,
              kind: 'arrival',
              airportCode: primaryAirport?.code,
              stayArea: city1,
              highlights: [`Arrival via ${primaryAirport?.name || dest.capital}`, `Check-in at ${city1}`],
              guidanceNote: tip0,
            },
            {
              day: 2,
              dayLabel: 'Day 2',
              title: landmark1.name,
              locationLabel: dest.capital,
              coordinates: jitterIfSame(landmark1.coordinates, primaryAirportCoords, 0),
              kind: 'explore',
              stayArea: city1,
              highlights: [attr0, `Morning architectural tour & heritage district`],
              guidanceNote: landmark1.note,
            },
            {
              day: 3,
              dayLabel: 'Day 3',
              title: `${dest.capital} Museums & Local Quarter`,
              locationLabel: city1,
              coordinates: jitterIfSame(fallbackCoords, landmark1.coordinates, 1),
              kind: 'explore',
              stayArea: city1,
              highlights: [attr2, dest.travelGuide.culturalInfo],
              guidanceNote: dest.travelGuide.localTransport,
            },
            {
              day: 4,
              dayLabel: 'Day 4',
              title: `Corridor Transfer to ${city2}`,
              locationLabel: secondaryAirport?.city || city2,
              coordinates: jitterIfSame(secondaryAirportCoords, fallbackCoords, 2),
              kind: 'transfer',
              airportCode: secondaryAirport?.code,
              stayArea: city2,
              highlights: [`Regional transit into ${city2}`, `Evening waterfront stroll`],
              guidanceNote: dest.flightInfo.routingNote,
            },
            {
              day: 5,
              dayLabel: 'Day 5',
              title: landmark2.name,
              locationLabel: city2,
              coordinates: jitterIfSame(landmark2.coordinates, secondaryAirportCoords, 3),
              kind: 'explore',
              stayArea: city2,
              highlights: [attr1, `Full-day guided excursion around ${city2}`],
              guidanceNote: landmark2.note,
            },
            {
              day: 6,
              dayLabel: 'Day 6',
              title: `Coastal / Highland Discovery`,
              locationLabel: city2,
              coordinates: jitterIfSame(landmark2.coordinates, secondaryAirportCoords, 0),
              kind: 'explore',
              stayArea: city2,
              highlights: [attr3, `Slow-paced local dining & cultural immersion`],
              guidanceNote: dest.travelGuide.weather,
            },
            {
              day: 7,
              dayLabel: 'Day 7',
              title: `Onward Leg to ${city3}`,
              locationLabel: thirdAirport ? `${thirdAirport.city} (${thirdAirport.code})` : city3,
              coordinates: jitterIfSame(thirdAirportCoords, landmark2.coordinates, 1),
              kind: 'transfer',
              airportCode: thirdAirport?.code,
              stayArea: city3,
              highlights: [`Morning transfer to ${city3}`, `Check-in at ${dest.accommodationInfo.categories[0] || 'Boutique Stay'}`],
              guidanceNote: dest.accommodationInfo.guidance,
            },
            {
              day: 8,
              dayLabel: 'Day 8',
              title: `${city3} Signature Experiences`,
              locationLabel: city3,
              coordinates: jitterIfSame(thirdAirportCoords, landmark2.coordinates, 2),
              kind: 'explore',
              stayArea: city3,
              highlights: [`Explore top viewpoints & local markets in ${city3}`, tip1],
              guidanceNote: dest.travelGuide.culturalInfo,
            },
            {
              day: 9,
              dayLabel: 'Day 9',
              title: `Return to ${primaryAirport?.city || dest.capital}`,
              locationLabel: dest.capital,
              coordinates: jitterIfSame(fallbackCoords, thirdAirportCoords, 3),
              kind: 'transfer',
              stayArea: city1,
              highlights: [`Final transit back to ${dest.capital}`, `Last-minute souvenirs & departure prep`],
              guidanceNote: 'Confirm online flight check-in 24 hours before departure.',
            },
            {
              day: 10,
              dayLabel: 'Day 10',
              title: `Depart ${primaryAirport?.city || dest.capital}`,
              locationLabel: primaryAirport ? `${primaryAirport.city} (${primaryAirport.code})` : dest.capital,
              coordinates: primaryAirportCoords,
              kind: 'departure',
              airportCode: primaryAirport?.code,
              stayArea: 'Outbound International Flight',
              highlights: [`Airport transfer to ${primaryAirport?.name || dest.capital}`, `Return flight home`],
              guidanceNote: tip0,
            },
          ];

    return rawStops.map((stop, index) => {
      if (index === 0) return stop;
      const prev = rawStops[index - 1];
      const dist = calcDistanceKm(prev.coordinates, stop.coordinates);
      return {
        ...stop,
        transitFromPrev: {
          mode: inferTransitMode(dist, dest),
          distanceKm: dist,
        },
      };
    });
  };

  const plans: ProposedItineraryPlan[] = (
    [
      { id: '5d', label: '5-Day Express', subtitle: 'Essential capital & signature highlight loop' },
      { id: '7d', label: '7-Day Classic', subtitle: 'Balanced multi-city pace with regional hub' },
      { id: '10d', label: '10-Day Grand Tour', subtitle: 'Extended multi-region explorer itinerary' },
    ] as const
  ).map((preset) => {
    const days = makeDays(preset.id);
    const totalDistanceKm = days.reduce((sum, d) => sum + (d.transitFromPrev?.distanceKm ?? 0), 0);
    return {
      id: preset.id,
      label: preset.label,
      subtitle: preset.subtitle,
      totalDays: days.length,
      days,
      totalDistanceKm,
    };
  });

  return plans;
}
