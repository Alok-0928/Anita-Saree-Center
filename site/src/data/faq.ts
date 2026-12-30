import { addons, blouseSizes, store } from '../config/store';
import { inr } from '../lib/format';

const blouse = addons.find((a) => a.id === 'blouse');

export const faq: { q: string; a: string }[] = [
  {
    q: 'How much is shipping?',
    a: `Shipping is free when your bag is ${inr(store.freeShippingFrom)} or more. Below that it is ${inr(store.shippingFee)} per order.`,
  },
  { q: 'When will my saree be sent?', a: `${store.dispatchText}. Blouse stitching and tassels can add a little time, and we will tell you on WhatsApp when we confirm the order.` },
  {
    q: 'Can I exchange a saree?',
    a: `Yes, within ${store.exchangeDays} days of delivery, if the saree is unworn and unwashed with its tags on. Sarees with a stitched blouse or other custom work cannot be exchanged.`,
  },
  { q: 'What is fall and pico, and is it really free?', a: 'Fall is a strip of cloth stitched inside the lower edge so the saree sits well. Pico finishes the edges so they do not fray. We do both free on every saree.' },
  {
    q: 'How does blouse stitching work?',
    a: `Tick “Blouse stitching” on the saree page${blouse ? ` (${inr(blouse.price)})` : ''} and choose a size from ${blouseSizes[0]} to ${blouseSizes.at(-1)}. For a custom fit, choose “Custom” and leave us a note. We confirm the measurements on WhatsApp before cutting.`,
  },
  ...(store.codEnabled ? [{ q: 'Do you offer cash on delivery?', a: 'Yes. Choose Cash on Delivery at checkout. You can also pay by UPI once we confirm the order.' }] : []),
  { q: 'How do I pay?', a: 'No payment is taken on this website. You send your order on WhatsApp, our team confirms the saree is available, and then you pay in the way you chose.' },
  { q: 'How do I look after my saree?', a: 'We suggest dry cleaning. Do not iron directly over stones or sequins, and store the saree folded in a cotton cloth. Each saree page has its own care note.' },
  { q: 'Will the colour look exactly like the photo?', a: 'We try to show colours as they are, but every screen is a little different. If you are unsure, message us on WhatsApp for more photos.' },
];
