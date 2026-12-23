/// <reference types="vitest" />
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Stamps dist/sw.js with the exact built asset manifest and a content hash. */
function offlinePrecachePlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'sf-familia-offline-precache',
    configResolved(cfg) {
      outDir = path.resolve(cfg.root, cfg.build.outDir);
    },
    closeBundle() {
      const swPath = path.join(outDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const files: string[] = ['./'];
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full);
          } else {
            const rel = path.relative(outDir, full).replace(/\\/g, '/');
            if (rel === 'sw.js' || rel === 'assets/og-share.jpg' || rel === 'assets/icon-512.png') continue;
            if (/\.(woff|woff2)$/.test(rel) && (!rel.endsWith('.woff2') || !/-latin(-ext)?-/.test(rel))) continue;
            files.push(`./${rel}`);
          }
        }
      };
      walk(outDir);
      files.sort();

      const hash = crypto.createHash('sha256').update(files.join('|')).digest('hex').slice(0, 10);
      const raw = fs.readFileSync(swPath, 'utf8');
      const stamped = raw
        .replace('__BUILD_HASH__', hash)
        .replace(/\/\*__PRECACHE_LIST__\*\/ \[[\s\S]*?\];/, `${JSON.stringify(files, null, 2)};`);
      fs.writeFileSync(swPath, stamped, 'utf8');
    },
  };
}

// base './' => works on Firebase Hosting AND GitHub Pages (any sub-path) without changes.
export default defineConfig({
  base: './',
  plugins: [react(), offlinePrecachePlugin()],
  server: { port: 5173 },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
