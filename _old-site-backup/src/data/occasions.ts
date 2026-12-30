import type { Occasion } from './sarees';

export const occasions: { name: Occasion; line: string; story: string; saree: string }[] = [
  { name: 'Wedding', line: 'Silks for the big day', saree: 'peacock-kanjivaram', story: 'Kanjivaram, Banarasi and Paithani silks with the weight and shine a wedding asks for.' },
  { name: 'Festive', line: 'Pujas, Diwali, family functions', saree: 'mustard-paithani', story: 'Bright silks, light Chanderi and Bandhani for pujas, Diwali and every family function between.' },
  { name: 'Party', line: 'Sangeet and reception nights', saree: 'lavender-georgette', story: 'Organza, georgette and tissue that move well and catch the light after dark.' },
  { name: 'Office', line: 'Crisp, light, all-day comfort', saree: 'navy-kota', story: 'Kota Doria, linen and Chanderi that stay neat from the first meeting to the ride home.' },
  { name: 'Daily', line: 'Soft cottons you’ll reach for', saree: 'lemon-mul', story: 'Soft mul, tant and linen that wash easily and drape in minutes.' },
];
