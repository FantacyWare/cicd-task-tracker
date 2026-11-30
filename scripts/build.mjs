import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../src/', import.meta.url));
const destination = fileURLToPath(new URL('../dist/', import.meta.url));

// For a static site, building means preparing the files Netlify will publish.
rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });
cpSync(source, destination, { recursive: true });
console.log('Build complete. Netlify will publish the dist folder.');
