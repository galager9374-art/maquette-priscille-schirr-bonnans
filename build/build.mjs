import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { build } from 'esbuild';

const b64 = (p) => readFileSync(p).toString('base64');
const css = readFileSync('style.css', 'utf8');
let tpl = readFileSync('template.html', 'utf8');

const fonts = `
@font-face{font-family:'Outfit';font-weight:500;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${b64('node_modules/@fontsource/outfit/files/outfit-latin-500-normal.woff2')}) format('woff2')}
@font-face{font-family:'Inter Tight';font-weight:100 900;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${b64('node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2')}) format('woff2')}`;

const imgs = ['arche', 'sejour', 'bain', 'chambre', 'planches', 'bleu', 'ombre', 'vases', 'rideaux', 'pergola', 'fenetre', 'sw-ocre', 'sw-boisclair', 'sw-planches', 'sw-ciel', 'sw-vase', 'sw-lin', 'sw-chene', 'sw-vert'];
const vars = imgs.map((k) => `--img-${k}:url(data:image/webp;base64,${b64(`../img/${k}.webp`)})`).join(';');

const out = await build({
  entryPoints: ['main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2019',
});
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

tpl = tpl.replace('/*FONTS*/', () => fonts).replace('/*IMGVARS*/', () => vars).replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
writeFileSync('../maquette-priscille.html', tpl);
console.log('maquette-priscille.html :', Math.round(statSync('../maquette-priscille.html').size / 1024), 'Ko ; JS', Math.round(js.length / 1024), 'Ko');
