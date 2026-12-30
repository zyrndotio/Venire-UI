import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/** Inlines relative @imports and hoists remote ones to the top, where CSS requires them. */
function bundle(entry: string): string {
  const remote = new Set<string>();
  const seen = new Set<string>();
  const inline = (file: string): string => {
    if (seen.has(file)) return '';
    seen.add(file);
    return readFileSync(file, 'utf8').replace(
      /^@import\s+(?:url\()?['"]([^'"]+)['"]\)?\s*;[ \t]*\n?/gm,
      (statement: string, target: string) => {
        if (/^https?:/.test(target)) {
          remote.add(statement.trim());
          return '';
        }
        return inline(resolve(dirname(file), target));
      },
    );
  };
  const body = inline(resolve(entry));
  return [...remote, body].join('\n');
}

mkdirSync('dist/themes', { recursive: true });
writeFileSync('dist/styles.css', bundle('src/index.css'));
writeFileSync('dist/fonts.css', bundle('src/core/fonts.css'));
writeFileSync(
  'dist/animations.css',
  bundle('src/animations/keyframes.css') + bundle('src/animations/motion.css'),
);
for (const name of readdirSync('src/themes')) {
  writeFileSync(`dist/themes/${name}`, bundle(`src/themes/${name}`));
}
console.log('CSS entry points written to dist/');

// Svelte components ship as source; the consumer's Svelte compiler builds them.
cpSync('src/svelte', 'dist/svelte', { recursive: true });

// Lets TypeScript accept `import 'venire-ui/styles'` without bundler type shims.
writeFileSync('dist/css.d.ts', 'export {};\n');
