import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';
import { collectionSlugs } from './data/collections';
import { colourNames } from './data/colours';
import { occasionNames } from './data/occasions';

const sarees = defineCollection({
  loader: file('src/content/sarees.json'),
  schema: z
    .object({
      id: z.string(),
      slug: z.string().regex(/^[a-z0-9-]+$/, 'Use small letters, numbers and dashes only'),
      name: z.string(),
      collection: z.enum(collectionSlugs),
      occasions: z.array(z.enum(occasionNames)).min(1),
      colour: z.string(),
      colourGroup: z.enum(colourNames),
      fabric: z.string(),
      work: z.string(),
      price: z.number().int().positive(),
      mrp: z.number().int().positive(),
      stock: z.number().int().min(0),
      isNew: z.boolean().default(false),
      isBestseller: z.boolean().default(false),
      description: z.string(),
      care: z.string(),
      sareeLength: z.string().default('5.5 m'),
      blousePiece: z.string().default('0.8 m'),
      /** File name of the photo. The same name is used in all four photo folders. */
      photo: z.string(),
      addedOn: z.coerce.date(),
    })
    .refine((s) => s.mrp >= s.price, { message: 'mrp must be the same as or higher than price' })
    .transform(({ photo, ...saree }) => ({
      ...saree,
      images: {
        product: `01-Product-Photos/${photo}`,
        model: `02-Model-Photos/${photo}`,
        closeup: `03-Fabric-Closeups/${photo}`,
        angle: `04-Bonus-Product-Angles/${photo}`,
      },
    })),
});

export const collections = { sarees };
