import type { ImageMetadata } from 'astro';

/* Finds client photos and videos by file name (no extension) in the project's assets folder. */
const byName = <T>(files: Record<string, T>) =>
  new Map(Object.entries(files).map(([path, file]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), file]));

const photos = byName(
  import.meta.glob<ImageMetadata>('../../../assets/images/*.{jpg,jpeg,png,webp,avif}', { eager: true, import: 'default' }),
);
const videos = byName(
  import.meta.glob<string>('../../../assets/videos/*.{mp4,webm}', { eager: true, import: 'default', query: '?url' }),
);

export const findPhoto = (name: string) => photos.get(name);
export const findVideo = (name: string) => videos.get(name);
