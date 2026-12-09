import { DestinationData } from '../types/travel.ts';
import { ASIAN_AND_ENGLISH_DESTINATIONS } from './destinationsAsiaEnglish.ts';
import { SCHENGEN_AND_MENA_DESTINATIONS } from './destinationsSchengenMena.ts';

export const ALL_DESTINATIONS: DestinationData[] = [
  ...ASIAN_AND_ENGLISH_DESTINATIONS,
  ...SCHENGEN_AND_MENA_DESTINATIONS,
];

export function findDestinationBySlug(slug: string): DestinationData | undefined {
  return ALL_DESTINATIONS.find((d) => d.slug === slug);
}

export const POPULAR_HOMEPAGE_SLUGS: string[] = [
  'malaysia',
  'thailand',
  'indonesia',
  'singapore',
  'sri-lanka',
  'japan',
  'uk-visa',
  'usa-visa',
  'canada-visa',
  'australia-visa',
  'new-zealand-visa',
  'schengen-visa',
  'turkey-visa',
  'azerbaijan-visa',
  'bahrain-visa',
  'morocco-visa',
  'egypt-visa',
  'south-africa-visa',
  'kenya-visa',
  'zimbabwe-visa',
];
