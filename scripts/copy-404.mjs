import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const dist = resolve('dist');
const index = resolve(dist, 'index.html');
const fallback = resolve(dist, '404.html');

if (!existsSync(index)) {
  console.error('dist/index.html 不存在，请先运行 vite build。');
  process.exit(1);
}
copyFileSync(index, fallback);
console.log('✓ dist/404.html 已生成（GitHub Pages SPA 深链回退）');
