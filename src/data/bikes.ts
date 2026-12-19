export type BikeId =
  | '1290-super-adventure-s'
  | '1390-super-duke-r'
  | '350-exc-f'
  | '390-enduro-r'
  | 'rc-390';

export type FinishId = 'factory-orange' | 'stealth-black' | 'podium-white' | 'factory-blue';
export type LightingId = 'studio' | 'sunset' | 'night';

export interface SpecRow {
  label: string;
  value: string;
}

export interface AnchorPoint {
  x: number;
  y: number;
}

export interface Bike {
  id: BikeId;
  name: string;
  shortName: string;
  numeral: string;
  tagline: string;
  price: number;
  priceFormatted: string;
  power: string;
  torque: string;
  weight: string;
  image: string;
  defaultFinish: FinishId;
  hasCustomMask: boolean;
  rearTyre: AnchorPoint;
  frontTyre: AnchorPoint;
  headlight: AnchorPoint;
  specs: SpecRow[];
  slotIndex: number;
}

export interface FinishOption {
  id: FinishId;
  name: string;
  swatch: string;
  rgb: [number, number, number];
  panelRgb: [number, number, number];
  trimRgb: [number, number, number];
}

export interface LightingOption {
  id: LightingId;
  name: string;
}

export interface MenuLink {
  id: string;
  label: string;
  hasDropdown?: boolean;
}

export const MENU_LINKS: MenuLink[] = [
  { id: 'home', label: 'Home' },
  { id: 'bikes', label: 'Bikes', hasDropdown: true },
  { id: 'riders', label: 'Riders' },
  { id: 'types', label: 'Types' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'blogs', label: 'Blogs' },
  { id: 'trade', label: 'Trade' },
  { id: 'contact', label: 'Contact' },
];

export const FINISHES: FinishOption[] = [
  {
    id: 'factory-orange',
    name: 'Factory orange',
    swatch: '#ff6600',
    rgb: [1.0, 0.4, 0.0],
    panelRgb: [0.98, 0.41, 0.05],
    trimRgb: [0.12, 0.12, 0.14],
  },
  {
    id: 'stealth-black',
    name: 'Stealth black',
    swatch: '#232428',
    rgb: [0.14, 0.14, 0.16],
    panelRgb: [0.12, 0.12, 0.14],
    trimRgb: [0.35, 0.36, 0.39],
  },
  {
    id: 'podium-white',
    name: 'Podium white',
    swatch: '#f2f0eb',
    rgb: [0.94, 0.93, 0.91],
    panelRgb: [0.95, 0.94, 0.92],
    trimRgb: [0.98, 0.42, 0.05],
  },
  {
    id: 'factory-blue',
    name: 'Factory blue',
    swatch: '#1c5cd6',
    rgb: [0.11, 0.36, 0.84],
    panelRgb: [0.12, 0.35, 0.82],
    trimRgb: [0.98, 0.42, 0.05],
  },
];

export const LIGHTING_LOOKS: LightingOption[] = [
  { id: 'studio', name: 'Studio' },
  { id: 'sunset', name: 'Sunset' },
  { id: 'night', name: 'Night' },
];

export const BIKES: Bike[] = [
  {
    id: 'rc-390',
    name: 'RC 390',
    shortName: 'RC 390',
    numeral: 'RC',
    tagline: 'Ready to race. Ready to dominate.',
    price: 330000,
    priceFormatted: '₹3,30,000',
    power: '43 HP',
    torque: '37 Nm',
    weight: '172 kg',
    image: '/images/bike-rc-390.png',
    defaultFinish: 'factory-blue',
    hasCustomMask: true,
    rearTyre: { x: 0.23, y: 0.87 },
    frontTyre: { x: 0.78, y: 0.87 },
    headlight: { x: 0.73, y: 0.31 },
    slotIndex: 0,
    specs: [
      { label: 'Engine', value: '373cc, Single-cyl, DOHC' },
      { label: 'Power', value: '43 HP @ 9000 rpm' },
      { label: 'Torque', value: '37 Nm @ 7000 rpm' },
      { label: 'Weight', value: '172 kg (wet)' },
      { label: 'Fuel capacity', value: '13.7 L' },
      { label: 'Seat height', value: '824 mm' },
    ],
  },
  {
    id: '390-enduro-r',
    name: '390 Enduro R',
    shortName: '390 Enduro R',
    numeral: '390',
    tagline: 'Ready to ride. Ready to dominate.',
    price: 450000,
    priceFormatted: '₹4,50,000',
    power: '44 HP',
    torque: '39 Nm',
    weight: '128 kg',
    image: '/images/bike-390-enduro-r.png',
    defaultFinish: 'factory-orange',
    hasCustomMask: false,
    rearTyre: { x: 0.22, y: 0.88 },
    frontTyre: { x: 0.79, y: 0.88 },
    headlight: { x: 0.69, y: 0.29 },
    slotIndex: 1,
    specs: [
      { label: 'Engine', value: '399cc, Single-cyl, DOHC' },
      { label: 'Power', value: '44 HP @ 8500 rpm' },
      { label: 'Torque', value: '39 Nm @ 7000 rpm' },
      { label: 'Weight', value: '128 kg (dry)' },
      { label: 'Fuel capacity', value: '11.5 L' },
      { label: 'Seat height', value: '890 mm' },
    ],
  },
  {
    id: '350-exc-f',
    name: '350 EXC-F',
    shortName: '350 EXC-F',
    numeral: '350',
    tagline: 'Ready to climb. Ready to conquer.',
    price: 1250000,
    priceFormatted: '₹12,50,000',
    power: '43 HP',
    torque: '44 Nm',
    weight: '111 kg',
    image: '/images/bike-350-exc-f.png',
    defaultFinish: 'podium-white',
    hasCustomMask: true,
    rearTyre: { x: 0.22, y: 0.88 },
    frontTyre: { x: 0.8, y: 0.88 },
    headlight: { x: 0.68, y: 0.28 },
    slotIndex: 2,
    specs: [
      { label: 'Engine', value: '350cc, Single-cyl, SOHC' },
      { label: 'Power', value: '43 HP @ 9000 rpm' },
      { label: 'Torque', value: '44 Nm @ 7000 rpm' },
      { label: 'Weight', value: '111 kg (dry)' },
      { label: 'Fuel capacity', value: '9.5 L' },
      { label: 'Seat height', value: '955 mm' },
    ],
  },
  {
    id: '1390-super-duke-r',
    name: '1390 Super Duke R',
    shortName: '1390 Super Duke R',
    numeral: '1390',
    tagline: 'Ready to race. Ready to win.',
    price: 2400000,
    priceFormatted: '₹24,00,000',
    power: '190 HP',
    torque: '145 Nm',
    weight: '197 kg',
    image: '/images/bike-1390-super-duke-r.png',
    defaultFinish: 'factory-orange',
    hasCustomMask: false,
    rearTyre: { x: 0.21, y: 0.86 },
    frontTyre: { x: 0.79, y: 0.86 },
    headlight: { x: 0.71, y: 0.34 },
    slotIndex: 3,
    specs: [
      { label: 'Engine', value: '1350cc, V-Twin, LC8' },
      { label: 'Power', value: '190 HP @ 10000 rpm' },
      { label: 'Torque', value: '145 Nm @ 8000 rpm' },
      { label: 'Weight', value: '197 kg (dry)' },
      { label: 'Fuel capacity', value: '17.5 L' },
      { label: 'Seat height', value: '834 mm' },
    ],
  },
  {
    id: '1290-super-adventure-s',
    name: '1290 Super Adventure S',
    shortName: '1290 Super Adventure S',
    numeral: '1290',
    tagline: 'Ready to ride. Ready to explore.',
    price: 2150000,
    priceFormatted: '₹21,50,000',
    power: '160 HP',
    torque: '138 Nm',
    weight: '229 kg',
    image: '/images/bike-1290-super-adventure-s.png',
    defaultFinish: 'factory-orange',
    hasCustomMask: false,
    rearTyre: { x: 0.2, y: 0.87 },
    frontTyre: { x: 0.79, y: 0.87 },
    headlight: { x: 0.73, y: 0.34 },
    slotIndex: 4,
    specs: [
      { label: 'Engine', value: '1301cc, V-Twin, LC8' },
      { label: 'Power', value: '160 HP @ 9000 rpm' },
      { label: 'Torque', value: '138 Nm @ 6500 rpm' },
      { label: 'Weight', value: '229 kg (dry)' },
      { label: 'Fuel capacity', value: '23 L' },
      { label: 'Seat height', value: '849 / 869 mm' },
    ],
  },
];

export function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN');
}

export function getBikeById(id: BikeId): Bike {
  return BIKES.find((b) => b.id === id) || BIKES[0];
}

export function getFinishById(id: FinishId): FinishOption {
  return FINISHES.find((f) => f.id === id) || FINISHES[0];
}

export interface HeroMessage {
  range: [number, number];
  align: 'center' | 'left' | 'right';
  kicker?: string;
  headline: string;
  body: string;
}

export const HERO_MESSAGES: HeroMessage[] = [
  {
    range: [0, 0.16],
    align: 'center',
    kicker: 'KTM Bikeville',
    headline: 'Ready to Race',
    body: 'Scroll to begin the ride.',
  },
  {
    range: [0.18, 0.42],
    align: 'left',
    headline: 'Engineered in Austria',
    body: 'Every KTM begins with obsessive engineering: race-proven parts, built to outlast the road.',
  },
  {
    range: [0.46, 0.70],
    align: 'right',
    headline: 'Built for Every Terrain',
    body: "From city streets to backcountry trails, there's a KTM designed for how you ride.",
  },
  {
    range: [0.74, 1.0],
    align: 'left',
    headline: 'Join the Orange Army',
    body: 'Millions of riders worldwide trust KTM to deliver on the promise: Ready to Race.',
  },
];

export const OFFERS = [
  'Free delivery on orders over ₹50,000',
  'Easy EMI from ₹4,999 a month',
  '100% genuine KTM parts',
  'New: 1390 Super Duke R now available',
  'Free 3 services on every new bike',
];

export interface DoorType {
  id: string;
  name: string;
  description: string;
  bikeIds: BikeId[];
  stretch: number;
}

export const DOOR_TYPES: DoorType[] = [
  {
    id: 'adventure',
    name: 'Adventure',
    description: 'Leave the road whenever it suits you.',
    bikeIds: ['390-enduro-r', '1290-super-adventure-s'],
    stretch: 92,
  },
  {
    id: 'naked',
    name: 'Naked',
    description: 'No fairing. Nothing between you and the torque.',
    bikeIds: ['1390-super-duke-r'],
    stretch: 124,
  },
  {
    id: 'enduro',
    name: 'Enduro',
    description: 'Rocks, roots and mud, and light enough to enjoy them.',
    bikeIds: ['350-exc-f', '390-enduro-r'],
    stretch: 118,
  },
  {
    id: 'street',
    name: 'Street',
    description: 'Weekday commute, weekend corners.',
    bikeIds: ['rc-390'],
    stretch: 122,
  },
  {
    id: 'touring',
    name: 'Touring',
    description: 'Big tank, tall screen, all day in the saddle.',
    bikeIds: ['1290-super-adventure-s'],
    stretch: 112,
  },
];

export interface EngineeringCaption {
  range: [number, number];
  headline: string;
  body: string;
}

export const ENGINEERING_CAPTIONS: EngineeringCaption[] = [
  {
    range: [0, 0.34],
    headline: 'Built for the Dirt',
    body: 'Every KTM is tested where it matters most, off the tarmac.',
  },
  {
    range: [0.34, 0.67],
    headline: 'Engineered to Push Limits',
    body: 'Precision suspension and race-bred power, ready for any terrain.',
  },
  {
    range: [0.67, 1.0],
    headline: 'Ready When You Are',
    body: 'From the showroom to the trail, in one ride.',
  },
];

export interface ReelItem {
  id: string;
  tag: string;
  duration: string;
  title: string;
  location: string;
  story: string;
  image: string;
  bikeId: BikeId;
  matchLabel: 'Filmed on' | 'Closest match';
}

export const REELS: ReelItem[] = [
  {
    id: 'super-duke-close',
    tag: 'Up close',
    duration: '0:17',
    title: 'Super Duke, piece by piece',
    location: 'atharva_outrider',
    story: 'A walk around the exposed orange trellis frame and 1350cc V-twin before the Sunday ride.',
    image: '/images/reel-closeup.jpg',
    bikeId: '1390-super-duke-r',
    matchLabel: 'Filmed on',
  },
  {
    id: 'one-wheel',
    tag: 'Wheelie',
    duration: '0:13',
    title: 'One wheel will do',
    location: 'Country lane',
    story: 'Second gear roll-on down an empty country stretch at golden hour. Front wheel barely touched tarmac.',
    image: '/images/reel-wheelie.jpg',
    bikeId: '350-exc-f',
    matchLabel: 'Closest match',
  },
  {
    id: 'burnout',
    tag: 'Burnout',
    duration: '0:14',
    title: 'Upside down burnout',
    location: 'Workshop yard',
    story: 'Full smoke and pure dirt-bike balance out back of the Bikeville paddock.',
    image: '/images/reel-superman.jpg',
    bikeId: '390-enduro-r',
    matchLabel: 'Closest match',
  },
  {
    id: 'open-road',
    tag: 'Open road',
    duration: '0:18',
    title: 'Grey sky, red helmet',
    location: 'atharva_outrider',
    story: 'Overcast morning blast down the highway with the LED blade cutting through the mist.',
    image: '/images/reel-highway.jpg',
    bikeId: '1390-super-duke-r',
    matchLabel: 'Filmed on',
  },
];

export const GALLERY_ROOMS = [
  { id: 'dirt', label: 'Dirt', subtitle: 'Enduro and motocross', progress: 0.14 },
  { id: 'track', label: 'Track', subtitle: 'Race-bred, flat out', progress: 0.38 },
  { id: 'street', label: 'Street', subtitle: 'Stunts, corners, commutes', progress: 0.62 },
  { id: 'trust', label: 'Trust', subtitle: 'What you get from us', progress: 0.88 },
];

export const GALLERY_PHOTOS = [
  { s: 8, side: -3.9, caption: 'Superman: hands off, feet off, nothing but sky', image: '/images/reel-superman.jpg' },
  { s: 17, side: -3.9, caption: 'Pine run: loose dirt and no line to follow', image: '/images/gallery-pine.jpg' },
  { s: 28, side: 3.9, caption: 'Flat out: through the smoke, still on the gas', image: '/images/gallery-track.jpg' },
  { s: 36, side: -3.9, caption: 'Full tuck: the view most riders get', image: '/images/gallery-track.jpg' },
  { s: 47, side: -3.9, caption: 'Wheelie: power the moment you ask for it', image: '/images/reel-wheelie.jpg' },
  { s: 55, side: 3.9, caption: 'Stoppie: all the weight on one wheel', image: '/images/reel-highway.jpg' },
];

export const TRUST_PROMISES = [
  'Only genuine KTM parts',
  'Certified technicians',
  'Delivery across India',
  'Easy EMI options',
];
