import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Copies YAML definitions from `architecture/` (source of truth) into
 * `public/architecture/` so Vite can serve them at `/architecture/*.yaml`.
 */
function architectureCopyPlugin(): Plugin {
  const archSrc = resolve(__dirname, 'architecture');
  const archDest = resolve(__dirname, 'public/architecture');

  function copyArchitectureFiles() {
    if (!existsSync(archSrc)) return;
    mkdirSync(archDest, { recursive: true });
    for (const file of readdirSync(archSrc)) {
      if (file === 'placeholders.yaml') continue;
      if (file.endsWith('.yaml') || file.endsWith('.yml')) {
        copyFileSync(resolve(archSrc, file), resolve(archDest, file));
      }
    }
  }

  return {
    name: 'architecture-copy',
    buildStart: copyArchitectureFiles,
    configureServer: copyArchitectureFiles,
  };
}

export default defineConfig({
  plugins: [react(), architectureCopyPlugin()],
});
