import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const files = import.meta.glob<ImageMetadata>('/public/Saree-Website-Images/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

/** Finds a photo by "folder/file.jpg". Stops the build with a clear message if it is missing. */
export function photo(path: string): ImageMetadata {
  const found = files[`/public/Saree-Website-Images/${path}`];
  if (!found) throw new Error(`Photo not found: public/Saree-Website-Images/${path}. Check the file name and folder.`);
  return found;
}

/** URL of one optimised copy, for scripts and share cards. */
export const optimised = async (path: string, width: number, format: 'webp' | 'jpg' = 'webp') =>
  (await getImage({ src: photo(path), width, format })).src;
