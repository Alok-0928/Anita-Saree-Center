import type { Saree } from '../data/sarees';

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const inr = (amount: number) => rupees.format(amount);

export const percentOff = ({ price, mrp }: Pick<Saree, 'price' | 'mrp'>) =>
  Math.round((1 - price / mrp) * 100);

export const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
