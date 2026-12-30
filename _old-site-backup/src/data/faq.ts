import { addons } from './addons';
import { store } from './store';
import { inr } from '../lib/format';

export const faq = [
  { q: 'Do you do fall, pico and blouse stitching?', a: `Fall and pico are done free on every saree. Blouse stitching is available for ${inr(addons[0].price)} (standard) and takes 5 to 7 extra days. Designer blouses are quoted in-store.` },
  { q: 'How long does delivery take?', a: `Sarees ship in 2 to 3 days. Delivery takes 4 to 6 days across India. Shipping is free above ${inr(store.freeShippingFrom)}.` },
  { q: 'What is your exchange policy?', a: 'Exchange within 7 days of delivery if the saree is unworn, with tags and original packing. Stitched blouses can’t be exchanged.' },
  { q: 'Is cash on delivery available?', a: `Yes, COD is available on orders up to ${inr(store.codLimit)}.` },
  { q: 'Are your silks pure?', a: 'Each silk saree comes with its weave and fabric details on the tag. Ask in-store for silk mark details on eligible pieces.' },
];
