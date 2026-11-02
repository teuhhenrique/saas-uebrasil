// Gera os ícones do app (tela inicial do celular) a partir de um desenho em SVG. Rodar: node scripts/icones.mjs
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const desenho = (margem) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#15663f"/>
  <g transform="translate(256 256) scale(${1 - margem}) translate(-256 -256)" fill="none" stroke="#fff" stroke-linejoin="round" stroke-linecap="round">
    <path d="M120 150l90-34 92 34 90-34v246l-90 34-92-34-90 34z" stroke-width="26" opacity=".55"/>
    <path d="M210 116v246M302 150v246" stroke-width="22" opacity=".55"/>
    <path d="M256 128c-48 0-84 36-84 82 0 62 84 150 84 150s84-88 84-150c0-46-36-82-84-82z" fill="#fff" stroke="none"/>
    <circle cx="256" cy="210" r="30" fill="#15663f" stroke="none"/>
  </g>
</svg>`;

const b = await chromium.launch();
const p = await b.newPage();
for (const [nome, tam, margem, raio] of [
  ['icone-192.png', 192, 0.08, 0],
  ['icone-512.png', 512, 0.08, 0],
  ['icone-maskable-512.png', 512, 0.28, 0],
  ['icone-apple-180.png', 180, 0.12, 0],
]) {
  await p.setViewportSize({ width: tam, height: tam });
  await p.setContent(`<style>html,body{margin:0}svg{width:${tam}px;height:${tam}px;display:block;border-radius:${raio}px}</style>${desenho(margem)}`);
  writeFileSync(`public/${nome}`, await p.screenshot({ omitBackground: false }));
}
await b.close();
console.log('ícones gerados em public/');
