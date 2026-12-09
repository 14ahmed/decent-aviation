export type ServiceType = 'flight' | 'visa' | 'umrah' | 'hotel' | 'general';

export type EnquiryStatus =
  | 'new'
  | 'in_review'
  | 'quoted'
  | 'follow_up'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export interface AirportOption {
  code: string;
  city: string;
  country: string;
  airportName: string;
  region: string;
  category?: 'international' | 'domestic';
}

export interface VisaCategoryDetail {
  type: string;
  validity: string;
  stayDuration: string;
  processingInfo: string;
  procedure: string;
}

export interface DestinationFaq {
  question: string;
  answer: string;
}

export type DestinationRegion = 'asian' | 'english' | 'schengen' | 'middle_east_other';

export interface DestinationData {
  slug: string;
  urlPath: string;
  name: string;
  region: DestinationRegion;
  tagline: string;
  heroSummary: string;
  capital: string;
  currency: string;
  language: string;
  timeZone: string;
  bestTimeToVisit: string;
  visualTheme: string;
  visaInfo: {
    lastUpdated: string;
    summary: string;
    nationalityNote: string;
    officialPortalName: string;
    officialPortalUrl: string;
    feeStructureNote: string;
    visaTypes: VisaCategoryDetail[];
  };
  requiredDocuments: string[];
  flightInfo: {
    popularDepartures: string[];
    arrivalAirports: { code: string; name: string; city: string }[];
    routingNote: string;
  };
  accommodationInfo: {
    popularCities: string[];
    categories: string[];
    guidance: string;
  };
  travelGuide: {
    attractions: string[];
    localTransport: string;
    weather: string;
    travelTips: string[];
    culturalInfo: string;
  };
  faqs: DestinationFaq[];
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
}

export interface UmrahPackage {
  id: string;
  tier: 'Economy' | 'Standard' | 'Premium' | 'Luxury' | 'Customized' | 'Family' | 'Group';
  title: string;
  departureCity: string;
  departureDate: string;
  durationDays: number;
  flightIncluded: boolean;
  makkahHotel: string;
  makkahDistanceHaram: string;
  madinahHotel: string;
  madinahDistanceHaram: string;
  transport: string;
  mealPlan: string;
  priceDisplay: string;
  availabilityVerified: boolean;
  availabilityNote: string;
  included: string[];
  excluded: string[];
}

export interface HotelShowcaseItem {
  id: string;
  name: string;
  city: string;
  country: string;
  category: '3 Star' | '4 Star' | '5 Star' | 'Luxury';
  locationSummary: string;
  description: string;
  amenities: string[];
  quoteOnlyNote: string;
}

export interface TravelPackageItem {
  id: string;
  category:
    | 'International Holiday'
    | 'Umrah Package'
    | 'Family Travel'
    | 'Honeymoon Travel'
    | 'Business Travel'
    | 'Customized Itinerary';
  title: string;
  destination: string;
  duration: string;
  highlights: string[];
  summary: string;
  quoteStatus: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category:
    | 'Visa Updates'
    | 'Travel Guides'
    | 'Flight Booking Tips'
    | 'International Destinations'
    | 'Umrah Guides'
    | 'Travel Requirements'
    | 'Airport Guides'
    | 'Travel News';
  author: string;
  publishedAt: string;
  updatedAt: string;
  verifiedImmigration: boolean;
  readTime: string;
  tableOfContents: string[];
  sections: { heading: string; body: string }[];
  relatedDestinations: string[];
  relatedServices: { label: string; path: string }[];
  faqs: DestinationFaq[];
}

export interface TestimonialItem {
  id: string;
  customerName: string;
  tripType: string;
  destination: string;
  outcome: string;
  verifiedByAdmin: boolean;
  recordedAt: string;
}

export interface SiteSettings {
  companyName: string;
  whatsappNumber: string;
  email: string;
  phone: string;
  officeAddress: string;
  facebookHandle?: string;
  facebookUrl?: string;
  instagramHandle?: string;
  instagramUrl?: string;
  heroHeadline: string;
  heroSubheadline: string;
  workingHours: string;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
}

export interface EnquiryRecord {
  id: string;
  referenceCode: string;
  serviceType: ServiceType;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  summary: string;
  payload: Record<string, unknown>;
  status: EnquiryStatus;
  quotationAmount: number | null;
  quotationCurrency: string;
  paidAmount: number;
  bookingConfirmed: boolean;
  ticketReference: string;
  followUpDate: string | null;
  notes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  nationality: string;
  passportNumber: string;
  passportExpiry: string;
  travelHistory: string[];
  followUpRecords: { date: string; summary: string; agentName: string }[];
  documents: string[];
  notes: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalEvents: number;
  widgetSubmissions: number;
  whatsappClicks: number;
  pageViews: number;
  recentEvents?: {
    type: string;
    label: string;
    path: string;
    timestamp: string;
  }[];
}
