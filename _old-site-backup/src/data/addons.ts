export const addons = [
  { id: 'blouse', name: 'Blouse stitching (standard)', price: 650, note: 'Adds 5 to 7 days' },
  { id: 'tassels', name: 'Pallu tassels (latkans)', price: 250, note: 'Matched to your pallu' },
  { id: 'gift', name: 'Gift box and note', price: 150, note: 'With your own message' },
] as const;

export type AddonId = (typeof addons)[number]['id'];

export const getAddon = (id: AddonId) => addons.find((a) => a.id === id)!;
