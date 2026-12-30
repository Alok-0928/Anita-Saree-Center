export const occasionNames = ['Wedding', 'Festive', 'Party', 'Haldi & Mehendi', 'Daily'] as const;
export type OccasionName = (typeof occasionNames)[number];

export const occasions: { slug: string; name: OccasionName; title: string; line: string; cover: string }[] = [
  {
    slug: 'wedding',
    name: 'Wedding',
    title: 'For the wedding',
    line: 'For the sister, the best friend and everyone in the family photo.',
    cover: '02-Model-Photos/01-peach-shaded-zari.jpg',
  },
  {
    slug: 'festive',
    name: 'Festive',
    title: 'For the festive days',
    line: 'Diyas lit, mithai out, and a colour that suits the mood.',
    cover: '02-Model-Photos/10-rani-siroski-jhalar.jpg',
  },
  {
    slug: 'party',
    name: 'Party',
    title: 'For the evening',
    line: 'Stone work that wakes up when the lights come on.',
    cover: '02-Model-Photos/06-rosegold-stone-crush.jpg',
  },
  {
    slug: 'haldi-mehendi',
    name: 'Haldi & Mehendi',
    title: 'For haldi and mehendi',
    line: 'Yellows, oranges and greens you can sit, sing and dance in.',
    cover: '02-Model-Photos/02-orange-yellow-zari.jpg',
  },
  {
    slug: 'daily',
    name: 'Daily',
    title: 'For every day',
    line: 'Soft, light and simple enough for a regular Tuesday.',
    cover: '02-Model-Photos/05-pista-stone-crush.jpg',
  },
];
