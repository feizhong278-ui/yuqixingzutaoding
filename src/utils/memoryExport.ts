import type { MemoryEntry } from '../types';
import { LETTER_TYPE_LABEL } from '../data/options';
import { formatDateReadable } from './date';
import { blobToDataUrl, escapeHtml } from './files';

function paragraphsToHtml(text: string): string {
  return escapeHtml(text)
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replace(/\n/g, '<br />')}</p>`)
    .join('');
}

function motifSvg(): string {
  return `<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true"><g fill="none" stroke="#705a3a" stroke-width="1.2"><rect x="9" y="9" width="46" height="46"/><circle cx="32" cy="32" r="16"/><circle cx="32" cy="32" r="5"/><path d="M32 9v6M32 49v6M9 27h7M48 27h7"/></g></svg>`;
}

export async function buildMemoryAlbumHtml(entry: MemoryEntry, artifactName: string): Promise<string> {
  const imageBlocks: string[] = [];
  const videoBlocks: string[] = [];

  for (const item of entry.media) {
    if (item.kind === 'image') {
      const data = await blobToDataUrl(item.blob);
      imageBlocks.push(`
        <figure class="image">
          <img src="${data}" alt="${escapeHtml(item.caption || item.name)}" />
          ${item.caption ? `<figcaption>${escapeHtml(item.caption)}</figcaption>` : ''}
        </figure>
      `);
    } else {
      const poster = item.poster ? await blobToDataUrl(item.poster) : '';
      videoBlocks.push(`
        <figure class="image video">
          ${poster ? `<img src="${poster}" alt="${escapeHtml(item.name)} 视频封面" />` : ''}
          <figcaption>视频记录${item.caption ? ` · ${escapeHtml(item.caption)}` : ''} <span class="note">（原始视频保存在本设备的良渚灵韵中）</span></figcaption>
        </figure>
      `);
    }
  }

  const letterHtml = entry.letter
    ? `
      <section class="letter">
        <div class="seal">笺</div>
        <p class="kicker">TIME LETTER · ${escapeHtml(LETTER_TYPE_LABEL[entry.letter.type])}</p>
        <h2>${escapeHtml(LETTER_TYPE_LABEL[entry.letter.type])}</h2>
        <div class="letter-body">${paragraphsToHtml(entry.letter.content)}</div>
        <p class="letter-note">此信笺为独立生成文本，不改动原始记忆记录。</p>
      </section>
    `
    : '';

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(entry.title)} · 良渚灵韵记忆</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #e2d7c3;
    color: #2b251d;
    font-family: "Noto Serif SC", "Songti SC", "STSong", "SimSun", serif;
    line-height: 1.95;
  }
  .sheet {
    width: min(860px, calc(100% - 32px));
    margin: 42px auto;
    padding: clamp(28px, 7vw, 74px);
    background:
      radial-gradient(circle at 30% 4%, rgba(255,250,238,.8), transparent 38%),
      #ece3d2;
    box-shadow: 0 30px 80px rgba(43,37,29,.18);
  }
  .top { display: flex; justify-content: space-between; gap: 20px; align-items: flex-start; border-bottom: 1px solid rgba(43,37,29,.24); padding-bottom: 22px; }
  .brand { display: flex; gap: 14px; align-items: center; }
  .brand strong { display: block; font-size: 24px; font-weight: 500; letter-spacing: .14em; }
  .brand small { display: block; font-family: "Noto Sans SC", "Noto Sans", "PingFang SC", sans-serif; font-size: 10px; letter-spacing: .2em; color: #6f6049; }
  .top .meta { text-align: right; font-size: 12px; color: #6f6049; letter-spacing: .04em; }
  .kicker { font-family: "Noto Sans SC", "Noto Sans", "PingFang SC", sans-serif; font-size: 11px; letter-spacing: .2em; color: #705a3a; margin: 38px 0 8px; }
  h1 { font-family: "Noto Serif SC", "Songti SC", serif; font-size: clamp(32px, 5vw, 48px); font-weight: 500; line-height: 1.4; letter-spacing: .06em; margin: 0; }
  .meta-line { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-top: 16px; color: #6a5c46; font-size: 13px; }
  .body { margin-top: 38px; border-top: 1px solid rgba(43,37,29,.16); padding-top: 32px; }
  .body p { margin: 0 0 1.1em; white-space: normal; font-size: 16px; color: #3a332a; line-height: 2; }
  .images { margin-top: 36px; display: flex; flex-direction: column; gap: 28px; }
  figure { margin: 0; }
  .image img { display: block; width: 100%; height: auto; border: 1px solid rgba(43,37,29,.12); }
  figcaption { padding-top: 9px; font-size: 12px; color: #6a5c46; }
  .note { color: #6f6049; }
  .letter { margin-top: 54px; padding: 30px; border: 1px solid rgba(140,107,53,.32); background: rgba(255,250,238,.38); position: relative; }
  .seal { position: absolute; top: 26px; right: 26px; width: 46px; height: 46px; border: 1px solid #705a3a; display: flex; align-items: center; justify-content: center; background: #705a3a; color: #f4ede0; font-family: "Huiwen Mincho", "Noto Serif SC", serif; font-size: 22px; }
  .letter h2 { font-size: 22px; font-weight: 500; margin: 0; letter-spacing: .08em; }
  .letter-body { margin-top: 22px; color: #3a332a; font-family: "Noto Serif SC", "Songti SC", serif; }
  .letter-body p { margin: 0 0 1em; font-size: 15px; line-height: 1.95; }
  .letter-note { margin: 22px 0 0; font-size: 11px; color: #6f6049; }
  .footer { margin-top: 48px; padding-top: 20px; border-top: 1px solid rgba(43,37,29,.2); display: flex; justify-content: space-between; gap: 18px; color: #6f6049; font-size: 11px; }
  @media print {
    body { background: #fff; }
    .sheet { width: 100%; margin: 0; padding: 32px; box-shadow: none; }
    .letter, .image { break-inside: avoid; }
  }
  @media (max-width: 600px) {
    .sheet { margin: 16px auto; padding: 24px; }
    .top { flex-direction: column; }
    .top .meta { text-align: left; }
    .footer { flex-direction: column; }
  }
</style>
</head>
<body>
  <main class="sheet">
    <header class="top">
      <div class="brand">
        ${motifSvg()}
        <div><strong>良渚灵韵</strong><small>LIANGZHU · IMPRINTS OF TIME</small></div>
      </div>
      <div class="meta">时光印记 · 个人记忆册<br />${escapeHtml(artifactName)}</div>
    </header>

    <p class="kicker">A MEMORY TO KEEP</p>
    <h1>${escapeHtml(entry.title)}</h1>
    <div class="meta-line">
      <span>${escapeHtml(formatDateReadable(entry.date, entry.time))}</span>
      ${entry.place ? `<span>${escapeHtml(entry.place)}</span>` : ''}
      ${entry.mood ? `<span>心情 · ${escapeHtml(entry.mood)}</span>` : ''}
    </div>

    ${entry.body ? `<section class="body">${paragraphsToHtml(entry.body)}</section>` : ''}
    ${imageBlocks.length ? `<section class="images">${imageBlocks.join('')}</section>` : ''}
    ${videoBlocks.length ? `<section class="images">${videoBlocks.join('')}</section>` : ''}
    ${letterHtml}

    <footer class="footer">
      <span>导出时间 · ${new Date().toLocaleString('zh-CN')}</span>
      <span>由良渚灵韵导出 · 原始记忆保存在生成它的设备浏览器中</span>
    </footer>
  </main>
</body>
</html>`;
}
