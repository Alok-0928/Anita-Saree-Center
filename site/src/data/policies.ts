import { store } from '../config/store';
import { inr } from '../lib/format';

/* Placeholder policies. The client must read, correct and approve these before launch. */
export const policies: { slug: string; title: string; description: string; sections: { heading: string; text: string[] }[] }[] = [
  {
    slug: 'shipping',
    title: 'Shipping',
    description: 'Shipping charges and dispatch times for Anita Saree Centre orders.',
    sections: [
      { heading: 'Charges', text: [`Orders of ${inr(store.freeShippingFrom)} or more ship free. Below that, shipping is ${inr(store.shippingFee)} per order. The free shipping amount is counted before any coupon.`] },
      { heading: 'When we send it', text: [`${store.dispatchText}, once your order is confirmed on WhatsApp.`, 'Blouse stitching, tassels and other custom work can take longer. We will tell you the expected date before we start.'] },
      { heading: 'Where we deliver', text: ['We deliver to addresses in India. If a courier cannot reach your PIN code, we will let you know on WhatsApp before you pay.'] },
      { heading: 'If a parcel arrives damaged', text: ['Please take photos before opening it fully and message us on WhatsApp within 24 hours.'] },
    ],
  },
  {
    slug: 'exchange-returns',
    title: 'Exchange & returns',
    description: `How the ${store.exchangeDays}-day exchange works at Anita Saree Centre.`,
    sections: [
      { heading: `${store.exchangeDays}-day exchange`, text: [`You can ask for an exchange within ${store.exchangeDays} days of delivery. The saree must be unworn, unwashed and in its original packing with tags on.`] },
      { heading: 'What cannot be exchanged', text: ['Sarees with a stitched blouse, added tassels or any other custom work cannot be exchanged, unless they reached you damaged or incorrect.'] },
      { heading: 'How to start', text: ['Message us on WhatsApp with your order reference and a photo of the saree. We will confirm the next step and any courier cost.'] },
      { heading: 'Refunds', text: ['If the saree you want is not available, we will offer store credit or a refund. Refund timing depends on how you paid.'] },
    ],
  },
  {
    slug: 'privacy',
    title: 'Privacy',
    description: 'What this website does and does not do with your details.',
    sections: [
      { heading: 'What stays on your device', text: ['Your bag, wishlist, coupon and recently viewed sarees are saved in your own browser. Clearing your browser data removes them.'] },
      { heading: 'When you order', text: ['The checkout form turns your details into a WhatsApp message. This website does not store them. When you press send, the message reaches our store, and WhatsApp’s own privacy policy also applies.'] },
      { heading: 'How we use your details', text: ['We use your name, phone number and address to confirm and deliver your order, and to help you afterwards.'] },
      { heading: 'Tracking', text: ['This website does not use advertising or analytics trackers.'] },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms',
    description: 'Terms for ordering from Anita Saree Centre.',
    sections: [
      { heading: 'Orders', text: ['Sending an order on WhatsApp is a request to buy. The order is confirmed when our team replies with availability and payment details.'] },
      { heading: 'Prices', text: ['Prices are in Indian rupees and include taxes. If a price on the website is wrong, we will tell you before you pay.'] },
      { heading: 'Colours and photos', text: ['We try to show colours accurately. Screens and lighting vary, so the saree may look slightly different in person.'] },
      { heading: 'Coupons', text: ['One coupon can be used per order. A first-order coupon is valid once per customer, and our team checks this when confirming.'] },
    ],
  },
];
