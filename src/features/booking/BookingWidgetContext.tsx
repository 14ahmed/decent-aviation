import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type WidgetTab = 'flights' | 'visa' | 'umrah' | 'hotels';

export interface MultiCitySegment {
  from: string;
  to: string;
  date: string;
}

export interface FlightsFormState {
  tripType: 'One Way' | 'Round Trip' | 'Multi-City';
  from: string;
  to: string;
  departureDate: string;
  returnDate: string;
  adults: number;
  children: number;
  infants: number;
  travelClass: 'Economy' | 'Premium Economy' | 'Business' | 'First Class';
  preferredAirline: string;
  multiCitySegments: MultiCitySegment[];
  contactName: string;
  whatsapp: string;
  email: string;
}

export interface VisaFormState {
  nationality: string;
  countryOfResidence: string;
  destinationCountry: string;
  visaCategory:
    | 'Tourist Visa'
    | 'Business Visa'
    | 'Visit Visa'
    | 'Family Visit Visa'
    | 'Transit Visa'
    | 'Student Visa'
    | 'Work Visa';
  intendedTravelDate: string;
  applicants: number;
  applicantName: string;
  whatsapp: string;
  email: string;
  additionalRequirements: string;
}

export interface UmrahFormState {
  departureCity: string;
  preferredDepartureDate: string;
  adults: number;
  children: number;
  infants: number;
  packageOption:
    | 'Economy Umrah'
    | 'Standard Umrah'
    | 'Premium Umrah'
    | 'Luxury Umrah'
    | 'Customized Umrah';
  makkahPreference: string;
  madinahPreference: string;
  duration: string;
  roomType: 'Quad' | 'Triple' | 'Double' | 'Family Suite';
  flightIncluded: 'Flight Included' | 'Land Only (Flight Excluded)';
  budgetRange: string;
  applicantName: string;
  whatsapp: string;
  email: string;
}

export interface HotelsFormState {
  destination: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  rooms: number;
  hotelCategory: '3 Star' | '4 Star' | '5 Star' | 'Luxury';
  preferredBudget: string;
  contactName: string;
  whatsapp: string;
  email: string;
}

interface BookingWidgetContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  activeTab: WidgetTab;
  setActiveTab: (tab: WidgetTab) => void;
  openWidget: (tab?: WidgetTab, prefill?: { destination?: string; toAirport?: string }) => void;
  flights: FlightsFormState;
  setFlights: React.Dispatch<React.SetStateAction<FlightsFormState>>;
  visa: VisaFormState;
  setVisa: React.Dispatch<React.SetStateAction<VisaFormState>>;
  umrah: UmrahFormState;
  setUmrah: React.Dispatch<React.SetStateAction<UmrahFormState>>;
  hotels: HotelsFormState;
  setHotels: React.Dispatch<React.SetStateAction<HotelsFormState>>;
}

const BookingWidgetContext = createContext<BookingWidgetContextValue | null>(null);

export function BookingWidgetProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<WidgetTab>('flights');

  const [flights, setFlights] = useState<FlightsFormState>({
    tripType: 'Round Trip',
    from: '',
    to: '',
    departureDate: '',
    returnDate: '',
    adults: 1,
    children: 0,
    infants: 0,
    travelClass: 'Economy',
    preferredAirline: '',
    multiCitySegments: [
      { from: '', to: '', date: '' },
      { from: '', to: '', date: '' },
    ],
    contactName: '',
    whatsapp: '',
    email: '',
  });

  const [visa, setVisa] = useState<VisaFormState>({
    nationality: '',
    countryOfResidence: '',
    destinationCountry: 'United Kingdom',
    visaCategory: 'Tourist Visa',
    intendedTravelDate: '',
    applicants: 1,
    applicantName: '',
    whatsapp: '',
    email: '',
    additionalRequirements: '',
  });

  const [umrah, setUmrah] = useState<UmrahFormState>({
    departureCity: '',
    preferredDepartureDate: '',
    adults: 2,
    children: 0,
    infants: 0,
    packageOption: 'Standard Umrah',
    makkahPreference: 'Near Haram Courtyard (4-Star / 5-Star)',
    madinahPreference: 'Markazia Area',
    duration: '10 Nights',
    roomType: 'Double',
    flightIncluded: 'Flight Included',
    budgetRange: 'Flexible / Verified Quote',
    applicantName: '',
    whatsapp: '',
    email: '',
  });

  const [hotels, setHotels] = useState<HotelsFormState>({
    destination: '',
    checkInDate: '',
    checkOutDate: '',
    adults: 2,
    children: 0,
    rooms: 1,
    hotelCategory: '4 Star',
    preferredBudget: 'Mid-Range / Flexible',
    contactName: '',
    whatsapp: '',
    email: '',
  });

  const openWidget = useCallback(
    (tab?: WidgetTab, prefill?: { destination?: string; toAirport?: string }) => {
      if (tab) setActiveTab(tab);
      if (prefill?.destination) {
        setVisa((prev) => ({ ...prev, destinationCountry: prefill.destination! }));
        setHotels((prev) => ({ ...prev, destination: prefill.destination! }));
      }
      if (prefill?.toAirport) {
        setFlights((prev) => ({ ...prev, to: prefill.toAirport! }));
      }
      setIsOpen(true);
    },
    []
  );

  const value = useMemo<BookingWidgetContextValue>(
    () => ({
      isOpen,
      setIsOpen,
      activeTab,
      setActiveTab,
      openWidget,
      flights,
      setFlights,
      visa,
      setVisa,
      umrah,
      setUmrah,
      hotels,
      setHotels,
    }),
    [isOpen, activeTab, openWidget, flights, visa, umrah, hotels]
  );

  return (
    <BookingWidgetContext.Provider value={value}>
      {children}
    </BookingWidgetContext.Provider>
  );
}

export function useBookingWidget() {
  const ctx = useContext(BookingWidgetContext);
  if (!ctx) throw new Error('useBookingWidget must be used inside BookingWidgetProvider');
  return ctx;
}
