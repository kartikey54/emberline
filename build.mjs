import * as esbuild from 'esbuild';
import fs from 'node:fs';
const dev = process.argv.includes('--dev');
fs.mkdirSync('dist', { recursive: true });
await esbuild.build({
  entryPoints: ['src/main.js'], bundle: true, minify: !dev, sourcemap: false,
  outfile: 'dist/game.js', format: 'iife', target: ['es2020'], legalComments: 'none',
  define: { __DEV__: dev ? 'true' : 'false' },
});
fs.copyFileSync('src/index.html', 'dist/index.html');
const kb = (f) => (fs.statSync(f).size / 1024).toFixed(0) + ' KB';
console.log('built', kb('dist/game.js'));
