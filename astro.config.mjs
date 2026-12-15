import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

const sorgenteWorker = new URL('./src/scripts/service-worker.js', import.meta.url);

export default defineConfig({
  integrations: [{
    name: 'mythos-offline',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const cartella = fileURLToPath(dir);
        const file = await readdir(cartella, { recursive: true, withFileTypes: true });
        const risorse = file
          .filter((voce) => voce.isFile())
          .map(({ parentPath, name }) => relative(cartella, join(parentPath, name)).split(sep).join('/'))
          .filter((percorso) => /^(?:_astro|immagini)\/.*\.(?:css|js|jpe?g|png|svg|webp)$/i.test(percorso))
          .sort();
        const percorsi = ['index.html', 'manifest.webmanifest', ...risorse];
        const urls = percorsi.map((percorso) => percorso === 'index.html' ? '/' : `/${percorso}`);
        const worker = await readFile(sorgenteWorker, 'utf8');

        const hash = createHash('sha256').update(worker).update(JSON.stringify(urls));
        for (const percorso of percorsi) hash.update(await readFile(new URL(percorso, dir)));
        const versione = hash.digest('hex').slice(0, 16);

        await writeFile(new URL('sw.js', dir),
          `const versione = "${versione}";\nconst risorseOffline = ${JSON.stringify(urls)};\n${worker}`);
      },
    },
  }],
});
