import { COLOURS, FABRICS, OCCASIONS } from './sarees';
import { slugify } from '../lib/format';

export interface NavLink {
  label: string;
  href: string;
}

export const weaveLinks: NavLink[] = FABRICS.map((label) => ({ label, href: `/shop/${slugify(label)}` }));

export const occasionLinks: NavLink[] = OCCASIONS.map((label) => ({
  label,
  href: `/occasion/${slugify(label)}`,
}));

export const colourLinks = Object.entries(COLOURS).map(([label, hex]) => ({
  label,
  hex,
  href: `/shop?colour=${slugify(label)}`,
}));

export const mainLinks: NavLink[] = [
  { label: 'Bridal', href: '/bridal' },
  { label: 'Weaves', href: '/weaves' },
  { label: 'Resellers', href: '/resellers' },
  { label: 'Visit store', href: '/visit' },
];

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: 'Shop',
    links: [
      { label: 'All sarees', href: '/shop' },
      { label: 'Banarasi', href: '/shop/banarasi' },
      { label: 'Kanjivaram', href: '/shop/kanjivaram' },
      { label: 'Cotton', href: '/shop/cotton' },
      { label: 'Wedding', href: '/occasion/wedding' },
      { label: 'Office wear', href: '/occasion/office' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Shipping & exchange', href: '/shipping-exchange' },
      { label: 'Blouse stitching', href: '/blouse-stitching' },
      { label: 'Questions', href: '/faq' },
      { label: 'Privacy', href: '/privacy' },
    ],
  },
  {
    title: 'Store',
    links: [
      { label: 'Visit store', href: '/visit' },
      { label: 'Bridal appointment', href: '/bridal' },
      { label: 'Weave guide', href: '/weaves' },
      { label: 'Resellers', href: '/resellers' },
    ],
  },
];
