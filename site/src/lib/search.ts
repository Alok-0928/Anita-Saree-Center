import { getCollection } from '../data/collections';
import type { Saree } from './sarees';

/** Everything a shopper might type to find this saree. */
export const searchText = (s: Saree) =>
  [s.name, getCollection(s.collection).name, s.colour, s.colourGroup, s.fabric, s.work, ...s.occasions, s.description]
    .join(' ')
    .toLowerCase();
