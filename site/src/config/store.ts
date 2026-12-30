/* ------------------------------------------------------------------
   STORE SETTINGS: everything the shop may want to change is in this file.
   Lines marked CONFIRM are placeholders until the client confirms them.
------------------------------------------------------------------- */

export const store = {
  name: 'Anita Saree Centre',
  tagline: 'Handpicked sarees, finished with care',

  /* Contact: CONFIRM all of these */
  whatsapp: '91XXXXXXXXXX', // country code + number, digits only, e.g. 919876543210
  phone: '+91 XXXXX XXXXX',
  email: 'hello@anitasareecentre.example',
  address: '[Shop number, street, area, city, PIN code – to be added]',
  hours: '[Opening days and hours – to be added]',
  mapUrl: '', // paste the Google Maps link here and a "Get directions" button appears
  social: { instagram: '', facebook: '', youtube: '' }, // paste full links; empty ones show as "coming soon"

  /* Shipping */
  freeShippingFrom: 2999, // compared with the bag total before any coupon
  shippingFee: 99,
  dispatchText: 'Usually dispatched in 2–3 days', // CONFIRM
  exchangeDays: 7,

  /* Payment */
  codEnabled: true, // false hides Cash on Delivery everywhere

  /* Labels */
  lowStockAt: 3, // "Only 2 left" appears at this number or below
  maxPerSaree: 10,

  /* true adds a soft marigold banner at the top of the home page */
  festiveMode: false,
  festiveMessage: 'The festive edit is here. Bright colours, zari borders, ready to wear.',
  festiveLink: '/occasions/festive',

  /* Shows the "details to be confirmed" line in the footer. Set to false at launch. */
  demoNotice: true,

  /** Home banner: seconds each slide stays. The gold bar and the photo zoom use the same time. */
  heroSlideSeconds: 4,
  announcements: [
    'Free shipping above ₹2,999',
    'Fall & pico done free on every saree',
    'Easy 7-day exchange',
  ],
};

/* Extra services. Prices: CONFIRM */
export const addons = [
  {
    id: 'blouse',
    name: 'Blouse stitching',
    price: 650,
    note: 'Stitched from the blouse piece in your size',
    needsSize: true,
  },
  { id: 'tassels', name: 'Tassels / latkan', price: 250, note: 'Added to the pallu edge', needsSize: false },
  { id: 'giftwrap', name: 'Gift wrap', price: 150, note: 'Wrapped and ready to give', needsSize: false },
];

export const blouseSizes = ['32', '34', '36', '38', '40', '42', '44'];

export interface Coupon {
  code: string;
  type: 'percent' | 'flat';
  value: number;
  minSubtotal: number;
  label: string;
}

/* EXAMPLE CODES. CONFIRM with the client before launch. */
export const coupons: Coupon[] = [
  { code: 'WELCOME10', type: 'percent', value: 10, minSubtotal: 0, label: '10% off your first order' },
  { code: 'FESTIVE200', type: 'flat', value: 200, minSubtotal: 2500, label: '₹200 off above ₹2,500' },
];

/** True while a setting still holds placeholder text. */
export const isPlaceholder = (value: string) => !value || /X{3,}|^\[|\.example$/.test(value);

/** A WhatsApp chat link with the message already typed. */
export const whatsappLink = (message: string) =>
  `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`;
