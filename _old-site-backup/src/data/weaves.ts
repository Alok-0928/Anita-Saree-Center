export interface Weave {
  name: string;
  /** Fabric page this weave shops from. */
  fabric: string;
  region: string;
  summary: string;
  made: string;
  feel: string;
  wear: string;
  /** Saree whose photo or drawing illustrates the weave. */
  saree: string;
}

export const weaves: Weave[] = [
  { name: 'Banarasi', fabric: 'Banarasi', region: 'Varanasi, Uttar Pradesh', saree: 'rani-banarasi', summary: 'Silk woven with gold and silver zari in Mughal-inspired florals. Heavy, regal and made for weddings.', made: 'Extra zari threads are worked into the silk by hand to raise each butti and floral vine.', feel: 'Smooth and weighty, with a pallu that holds its fall.', wear: 'Weddings, receptions and big festivals.' },
  { name: 'Kanjivaram', fabric: 'Kanjivaram', region: 'Kanchipuram, Tamil Nadu', saree: 'peacock-kanjivaram', summary: 'Thick mulberry silk with contrast borders joined by the korvai technique. Lasts for generations.', made: 'Body and border are woven in different colours and interlocked on the loom, so the join is as strong as the cloth.', feel: 'Dense and lustrous, with crisp pleats.', wear: 'Wedding ceremonies and temple visits.' },
  { name: 'Paithani', fabric: 'Paithani', region: 'Yeola, Maharashtra', saree: 'mustard-paithani', summary: 'Tapestry-woven silk with peacock and lotus pallus. The pride of a Maharashtrian wardrobe.', made: 'Each motif is built with small separate bobbins of colour, so the pallu looks nearly the same on both sides.', feel: 'Soft silk with a rich, substantial pallu.', wear: 'Weddings, Gudi Padwa and family milestones.' },
  { name: 'Chanderi', fabric: 'Chanderi', region: 'Chanderi, Madhya Pradesh', saree: 'ivory-chanderi', summary: 'Sheer silk-cotton with fine buttis. Light, graceful and perfect for day functions.', made: 'Fine silk is crossed with cotton, and small gold buttis are added by hand as the cloth grows.', feel: 'Crisp, sheer and almost weightless.', wear: 'Pujas, day functions and the office.' },
  { name: 'Bandhani', fabric: 'Bandhani', region: 'Kutch, Gujarat', saree: 'red-bandhani', summary: 'Thousands of tiny hand-tied dots dyed in bright colours. Festive and joyful.', made: 'Pinches of cloth are tied tightly with thread before dyeing. Each knot leaves a small undyed dot.', feel: 'Fluid gajji silk with a satin face and a slight crinkle.', wear: 'Mehendi, haldi, Navratri and weddings.' },
  { name: 'Patola', fabric: 'Patola', region: 'Patan and Rajkot, Gujarat', saree: 'maroon-patola', summary: 'Ikat silk where threads are dyed before weaving into geometric patterns.', made: 'The pattern is tied and dyed into the threads first, then lined up on the loom. Rajkot patola dyes one set of threads.', feel: 'Smooth, light silk with softly feathered edges to the pattern.', wear: 'Weddings and festive evenings.' },
  { name: 'Kota Doria', fabric: 'Cotton', region: 'Kota, Rajasthan', saree: 'navy-kota', summary: 'Airy cotton-silk with signature square checks. Cool for Indian summers.', made: 'Threads of different thickness are woven into tiny squares called khats, which give the open check.', feel: 'Very airy, with a little crispness.', wear: 'Long workdays and hot afternoons.' },
  { name: 'Tant', fabric: 'Cotton', region: 'Shantipur, West Bengal', saree: 'coral-tant', summary: 'Crisp handloom cotton with woven borders. Bengal’s everyday classic.', made: 'Fine cotton is handwoven with a thicker border and pallu, then starched for its crisp finish.', feel: 'Crisp at first, softer with every wash.', wear: 'Every day, and pujas at home.' },
  { name: 'Linen', fabric: 'Linen', region: 'Bhagalpur, Bihar', saree: 'mint-linen', summary: 'Soft handloom linen with a natural texture and tissue-striped pallus.', made: 'Flax yarn is handwoven in a plain weave, with metallic tissue threads added at the pallu.', feel: 'Cool and textured, with relaxed pleats.', wear: 'Office days and easy lunches.' },
  { name: 'Tussar', fabric: 'Tussar', region: 'Bhagalpur, Bihar', saree: 'black-tussar', summary: 'Textured wild silk with a natural sheen, finished with hand kantha.', made: 'Yarn from tussar cocoons is woven into cloth, then embroidered with small running stitches.', feel: 'Lightly grainy, warm and breathable.', wear: 'Evenings out and smart office days.' },
  { name: 'Organza', fabric: 'Organza', region: 'Surat, Gujarat', saree: 'green-organza', summary: 'Sheer and modern, with painted florals and embroidered edges.', made: 'Fine twisted yarn is woven openly and finished to stay crisp, then painted or embroidered.', feel: 'Sheer, light and structured.', wear: 'Parties, haldi and daytime receptions.' },
  { name: 'Georgette', fabric: 'Georgette', region: 'Surat, Gujarat', saree: 'lavender-georgette', summary: 'Flowing party drapes with sequins and shimmer.', made: 'Tightly twisted yarns give the cloth its fine crinkle. Sequins are added after weaving.', feel: 'Fluid, with a soft bounce.', wear: 'Sangeet and cocktail nights.' },
  { name: 'Chiffon', fabric: 'Chiffon', region: 'Surat, Gujarat', saree: 'onion-chiffon', summary: 'Light, soft and simple to drape, often printed with small florals.', made: 'Fine twisted yarn in an open plain weave makes a light cloth that takes prints well.', feel: 'Feather-light and soft on the skin.', wear: 'Day parties, travel and dinners.' },
];

/** Short lines for the home page tiles, in display order. */
export const weaveTiles: { fabric: string; line: string }[] = [
  { fabric: 'Banarasi', line: 'Zari-woven Varanasi silk' },
  { fabric: 'Kanjivaram', line: 'Temple-border South silk' },
  { fabric: 'Paithani', line: 'Peacock pallus from Yeola' },
  { fabric: 'Chanderi', line: 'Featherlight silk-cotton' },
  { fabric: 'Bandhani', line: 'Hand-tied dots of Kutch' },
  { fabric: 'Organza', line: 'Sheer, modern, floral' },
  { fabric: 'Cotton', line: 'Everyday handlooms' },
  { fabric: 'Georgette', line: 'Flowing party drapes' },
];

export const fabricStory = (fabric: string) =>
  fabric === 'Cotton'
    ? 'Kota Doria, mul and tant: breathable handlooms for work, home and hot afternoons.'
    : weaves.find((w) => w.fabric === fabric)!.summary;
