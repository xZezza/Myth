import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { generi, nomiAmbienti } from './lib/catalogo';

const fontiAntiche = z.array(z.object({ testo: z.string().min(1), url: z.url() })).min(1);

const schede = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/schede' }),
  schema: z.object({
    nome: z.string().min(1),
    genere: z.enum(generi),
    ambienti: z.array(z.enum(nomiAmbienti)),
    fonti: fontiAntiche,
    collegamenti: z.array(reference('schede')),
    lo_trovi_in: z.array(z.string()),
    immagine: z.object({
      url: z.union([z.url(), z.string().startsWith('/immagini/')]),
      alt: z.string().min(1),
      didascalia: z.string().min(1),
      fonte: z.url(),
      licenza: z.object({ nome: z.string().min(1), url: z.url() }).optional(),
    }).optional(),
  }),
});

const storie = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/storie' }),
  schema: z.object({
    titolo: z.string().min(1),
    sommario: z.string().min(1),
    ambiente: z.enum(nomiAmbienti),
    copertina: reference('schede').optional(),
    collegamenti: z.array(reference('schede')).min(1),
    fonti: fontiAntiche,
  }),
});

export const collections = { schede, storie };
