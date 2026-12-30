/* The one place that decides how an order is placed.

   TODO (Razorpay): add a `razorpay` provider below that
     1. asks your own server to create a Razorpay order (never put the secret key in this site),
     2. opens Razorpay Checkout with the returned order id,
     3. resolves `{ status: 'placed' }` after your server verifies the payment signature.
   Then change `activeProvider`. The checkout page does not need to change. */
import { whatsappLink } from '../config/store';
import { orderMessage, type CartLine, type Customer, type Totals } from './cart';

export interface Order {
  ref: string;
  lines: CartLine[];
  totals: Totals;
  customer: Customer;
}

export type PlaceResult = { status: 'placed' } | { status: 'blocked'; url: string };

interface PaymentProvider {
  place(order: Order): PlaceResult | Promise<PlaceResult>;
}

const whatsapp: PaymentProvider = {
  place({ ref, lines, totals, customer }) {
    const url = whatsappLink(orderMessage(ref, lines, totals, customer));
    const tab = window.open(url, '_blank');
    if (!tab) return { status: 'blocked', url };
    tab.opener = null;
    return { status: 'placed' };
  },
};

const activeProvider: PaymentProvider = whatsapp;

export const placeOrder = (order: Order) => activeProvider.place(order);
