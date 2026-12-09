import { copyFile, mkdir } from 'node:fs/promises';
import { build } from 'esbuild';

await mkdir('dist', { recursive: true });
await Promise.all([
  ...['index.html', 'app.html', 'about.html', 'logo.svg', 'city.svg', 'welcome.svg', 'lingvista-ai.js']
    .map(file => copyFile(file, `dist/${file}`)),
  build({
    entryPoints: ['scripts/identity-client.mjs'],
    outfile: 'dist/identity-client.js',
    format: 'esm',
    bundle: true,
    minify: true,
    platform: 'browser',
  }),
]);
