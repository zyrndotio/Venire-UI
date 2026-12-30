import { defineConfig } from 'vite';

// `vite` serves the playground; `vite build` emits the ESM library.
export default defineConfig(({ command }) =>
  command === 'serve'
    ? { root: 'playground', server: { fs: { allow: ['..'] } } }
    : {
        build: {
          lib: {
            entry: { index: 'src/index.ts', audio: 'src/audio.ts', 'react/index': 'src/react/index.ts' },
            formats: ['es'],
            fileName: (_format, name) => `${name}.js`,
          },
          emptyOutDir: true,
          rollupOptions: {
            external: ['react'],
            output: { banner: (chunk) => (chunk.name === 'react/index' ? "'use client';" : '') },
          },
          sourcemap: false,
        },
      },
);
