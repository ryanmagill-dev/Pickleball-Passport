/**
 * January 14 to 22, 2027 day-by-day itinerary (Bangkok + Chiang Mai).
 * One source for the trip page accordion and the TouristTrip JSON-LD.
 * Plain data only, so server components can import it.
 */

export type DayIcon = 'trophy' | 'landmark' | 'ship' | 'sparkles' | 'plane';

export interface TimeSlot {
  label: string;
  description: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  city: string;
  hotel: string;
  vibe: string;
  icon: DayIcon;
  slots: TimeSlot[];
}

export const JANUARY_ITINERARY: ItineraryDay[] = [
  {
    day: 1,
    title: 'Arrival Day',
    city: 'Bangkok',
    hotel: 'Our 5-Star Bangkok riverside hotel',
    vibe: 'Land, breathe, bond',
    icon: 'sparkles',
    slots: [
      { label: 'Highlights', description: 'Land in Bangkok, check in, welcome dinner.' },
    ],
  },
  {
    day: 2,
    title: 'Pickleball + River Cruise',
    city: 'Bangkok',
    hotel: 'Our 5-Star Bangkok riverside hotel',
    vibe: 'Shake off the rust, then cruise the river',
    icon: 'trophy',
    slots: [
      { label: 'Highlights', description: 'First pickleball session. Sunset long-tail boat cruise on the Chao Phraya. Riverside group dinner.' },
    ],
  },
  {
    day: 3,
    title: 'Temples, Street Food + Pickleball',
    city: 'Bangkok',
    hotel: 'Our 5-Star Bangkok riverside hotel',
    vibe: 'One temple done right, eat everything, then play',
    icon: 'landmark',
    slots: [
      { label: 'Highlights', description: 'Guided tour of Wat Pho (Reclining Buddha), street food walk through Chinatown, second pickleball session. Free evening to explore.' },
    ],
  },
  {
    day: 4,
    title: 'Fly to Chiang Mai',
    city: 'Chiang Mai',
    hotel: 'Our 5-Star Chiang Mai Riverside Resort',
    vibe: 'New city, ancient ruins, welcome feast',
    icon: 'plane',
    slots: [
      { label: 'Highlights', description: 'Domestic flight to Chiang Mai. Wiang Kum Kam bike tour through the ancient Lanna ruins. Welcome dinner.' },
    ],
  },
  {
    day: 5,
    title: 'Pickleball + Elephant Nature Park',
    city: 'Chiang Mai',
    hotel: 'Our 5-Star Chiang Mai Riverside Resort',
    vibe: 'Compete, then meet the elephants',
    icon: 'trophy',
    slots: [
      { label: 'Highlights', description: 'Third pickleball session. Full-day visit to Elephant Nature Park, ethical and observation-based.' },
    ],
  },
  {
    day: 6,
    title: 'Chiang Rai Day Trip',
    city: 'Chiang Mai',
    hotel: 'Our 5-Star Chiang Mai Riverside Resort',
    vibe: 'White Temple, Blue Temple, mountain country',
    icon: 'landmark',
    slots: [
      { label: 'Highlights', description: 'Full-day trip to Chiang Rai. Wat Rong Khun, the White Temple, and Wat Rong Suea Ten, the Blue Temple.' },
    ],
  },
  {
    day: 7,
    title: 'Final Pickleball + Tournament',
    city: 'Chiang Mai',
    hotel: 'Our 5-Star Chiang Mai Riverside Resort',
    vibe: 'Compete, celebrate, choose your afternoon',
    icon: 'trophy',
    slots: [
      { label: 'Highlights', description: 'Fourth pickleball session and fun tournament, awards and group photos. Afternoon free to choose your own activity.' },
    ],
  },
  {
    day: 8,
    title: 'Chiang Mai at Your Own Pace',
    city: 'Chiang Mai',
    hotel: 'Our 5-Star Chiang Mai Riverside Resort',
    vibe: 'Slow morning, one last night together',
    icon: 'sparkles',
    slots: [
      { label: 'Highlights', description: 'Free day to explore Chiang Mai at your own pace. Farewell dinner in the evening.' },
    ],
  },
  {
    day: 9,
    title: 'Departure Day',
    city: 'Chiang Mai',
    hotel: 'Our 5-Star Chiang Mai Riverside Resort',
    vibe: 'Fly home from Chiang Mai, or on to Phuket',
    icon: 'plane',
    slots: [
      { label: 'Highlights', description: 'Breakfast, check out. Fly home from Chiang Mai (CNX), or continue to the Phuket extension. No return flight to Bangkok.' },
    ],
  },
];
