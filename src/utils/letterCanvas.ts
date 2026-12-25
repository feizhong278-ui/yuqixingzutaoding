import type { LetterStyle, LetterType } from '../types';
import { LETTER_STYLE_LABEL, LETTER_TYPE_LABEL } from '../data/options';
import { formatChineseDate } from './date';
import { blobToDataUrl } from './files';
import { assetPath } from './assets';

export interface LetterCanvasOptions {
  content: string;
  type: LetterType;
  style: LetterStyle;
  date: string;
  memoryTitle: string;
  artifactName: string;
  artifactSeriesLabel: string;
  artifactPattern: string;
  generationMode: 'demo' | 'remote';
  edited?: boolean;
}

interface WrappedParagraph {
  lines: string[];
}

const WIDTH = 1200;
const MIN_HEIGHT = 1600;
const PAD_X = 104;
const BODY_TOP = 384;
const BODY_LINE_HEIGHT = 74;
const BODY_FONT_SIZE = 36;
const PARAGRAPH_GAP = 22;
const FOOTER_RESERVE = 320;
const TEXT = '#2b251d';
const MUTED = '#6a5c46';
const FAINT = '#6f6049';
const ACCENT = '#705a3a';
const PAPER = '#f4ede0';

type SpacedContext = CanvasRenderingContext2D & { letterSpacing?: string };

const imageCache = new Map<string, HTMLImageElement | null>();

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (imageCache.has(src)) return Promise.resolve(imageCache.get(src) ?? null);
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => {
      imageCache.set(src, null);
      resolve(null);
    };
    img.src = src;
  });
}

function setLetterSpacing(ctx: CanvasRenderingContext2D, value: string): void {
  (ctx as SpacedContext).letterSpacing = value;
}

function tokenize(paragraph: string): string[] {
  return paragraph.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*|[\s\S]/g) ?? [];
}

const CLOSING_PUNCTUATION = '，。！？；：、）》」』】…—,.!?;:)';
const OPENING_PUNCTUATION = '（《「『【(';

function wrapParagraph(ctx: CanvasRenderingContext2D, paragraph: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  const tokens = tokenize(paragraph);
  const widthOf = (value: string) => ctx.measureText(value).width;

  for (const token of tokens) {
    if (token.trim() === '') {
      if (!line) continue;
      if (widthOf(line + token) <= maxWidth) line += token;
      else {
        lines.push(line.trimEnd());
        line = '';
      }
      continue;
    }

    if (widthOf(line + token) <= maxWidth) {
      line += token;
      continue;
    }

    if (!line) {
      line = token;
      continue;
    }

    if (CLOSING_PUNCTUATION.includes(token)) {
      lines.push((line + token).trimEnd());
      line = '';
      continue;
    }

    let carry = '';
    while (line && OPENING_PUNCTUATION.includes(line[line.length - 1])) {
      carry = line[line.length - 1] + carry;
      line = line.slice(0, -1);
    }
    lines.push(line.trimEnd());
    line = `${carry}${token}`;
  }

  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

function wrapContent(
  ctx: CanvasRenderingContext2D,
  content: string,
  maxWidth: number,
): WrappedParagraph[] {
  const paragraphs = content
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\n+/g, ' ').trim())
    .filter(Boolean);

  return paragraphs.map((paragraph) => ({ lines: wrapParagraph(ctx, paragraph, maxWidth) }));
}

function drawPaperBackground(
  ctx: CanvasRenderingContext2D,
  height: number,
  texture: HTMLImageElement | null,
  pattern: HTMLImageElement | null,
  grain: HTMLImageElement | null,
) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, WIDTH, height);

  if (texture) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.26;
    ctx.drawImage(texture, 0, 0, WIDTH, height);
    ctx.restore();
  }

  const light = ctx.createRadialGradient(WIDTH * 0.42, 180, 40, WIDTH * 0.42, 180, 760);
  light.addColorStop(0, 'rgba(250, 244, 231, 0.64)');
  light.addColorStop(1, 'rgba(255, 250, 238, 0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, WIDTH, height);

  if (pattern) {
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.drawImage(pattern, WIDTH - 640, -170, 780, 780);
    ctx.globalAlpha = 0.055;
    ctx.drawImage(pattern, -260, height - 560, 720, 720);
    ctx.restore();
  }

  if (grain) {
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = ctx.createPattern(grain, 'repeat') ?? 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, WIDTH, height);
    ctx.restore();
  }

  ctx.save();
  ctx.strokeStyle = 'rgba(130, 101, 63, 0.32)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(36, 36, WIDTH - 72, height - 72);
  ctx.strokeStyle = 'rgba(130, 101, 63, 0.17)';
  ctx.strokeRect(46, 46, WIDTH - 92, height - 92);
  ctx.restore();
}

function drawSeal(ctx: CanvasRenderingContext2D, x: number, y: number, char: string) {
  ctx.save();
  ctx.fillStyle = ACCENT;
  ctx.fillRect(x, y, 80, 80);
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 8, y + 8, 64, 64);
  ctx.beginPath();
  ctx.arc(x + 40, y + 40, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '400 28px "Huiwen Mincho", "Noto Serif SC Variable", "Noto Serif SC", "Songti SC", serif';
  ctx.fillText(char, x + 40, y + 42);
  ctx.restore();
}

function drawLogo(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement | null,
  x: number,
  y: number,
  height: number,
) {
  if (logo) {
    const width = (logo.width / logo.height) * height;
    ctx.drawImage(logo, x, y, width, height);
    return;
  }
  ctx.save();
  ctx.fillStyle = TEXT;
  ctx.font = '400 46px "Noto Serif SC Variable", "Noto Serif SC", "Songti SC", serif';
  ctx.textBaseline = 'top';
  ctx.fillText('良渚灵韵', x, y);
  ctx.restore();
}

function drawTextLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: {
    font: string;
    color: string;
    align?: CanvasTextAlign;
    spacing?: string;
    baseline?: CanvasTextBaseline;
  },
) {
  ctx.save();
  ctx.font = options.font;
  ctx.fillStyle = options.color;
  ctx.textAlign = options.align ?? 'left';
  ctx.textBaseline = options.baseline ?? 'alphabetic';
  setLetterSpacing(ctx, options.spacing ?? '0px');
  ctx.fillText(text, x, y);
  ctx.restore();
}

/**
 * Renders the letter at 1200 logical CSS pixels wide. `scale` multiplies the
 * output resolution for export while preserving the exact same typography.
 */
export async function renderLetterCanvas(
  options: LetterCanvasOptions,
  scale: number = 1,
): Promise<HTMLCanvasElement> {
  const serif = '"Noto Serif SC Variable", "Noto Serif SC", "Songti SC", "STSong", serif';
  const sans = '"Noto Sans SC Variable", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  const ming = '"Huiwen Mincho", "Noto Serif SC Variable", "Noto Serif SC", "Songti SC", serif';
  const latin = sans;

  if (document.fonts?.load) {
    await Promise.all([
      document.fonts.load(`400 ${BODY_FONT_SIZE}px "Noto Serif SC Variable"`, options.content).catch(() => undefined),
      document.fonts.load('500 27px "Noto Serif SC Variable"', options.type).catch(() => undefined),
      document.fonts.load('400 30px "Huiwen Mincho"', '时光信笺').catch(() => undefined),
      document.fonts.load('400 21px "Huiwen Mincho"', '一器藏千年，一念存时光。').catch(() => undefined),
      document.fonts.load('400 28px "Huiwen Mincho"', options.artifactName.slice(-1)).catch(() => undefined),
      document.fonts.load('400 16px "Noto Sans SC Variable"', options.memoryTitle).catch(() => undefined),
    ]);
  }

  const [texture, pattern, grain, logo] = await Promise.all([
    loadImage(assetPath('assets/textures/paper.webp')),
    loadImage(options.artifactPattern),
    loadImage(assetPath('assets/textures/grain.jpg')),
    loadImage(assetPath('assets/brand/logo-dark.png')),
  ]);

  const measureCanvas = document.createElement('canvas');
  measureCanvas.width = WIDTH;
  measureCanvas.height = 10;
  const measure = measureCanvas.getContext('2d');
  if (!measure) throw new Error('无法创建信笺画布。');
  measure.font = `400 ${BODY_FONT_SIZE}px ${serif}`;
  setLetterSpacing(measure, '1.2px');

  const maxBodyWidth = WIDTH - PAD_X * 2;
  const paragraphs = wrapContent(measure, options.content, maxBodyWidth);
  const bodyHeight = paragraphs.reduce(
    (total, paragraph, index) => total + paragraph.lines.length * BODY_LINE_HEIGHT + (index > 0 ? PARAGRAPH_GAP : 0),
    0,
  );
  const bodyEnd = BODY_TOP + bodyHeight;
  const height = Math.max(MIN_HEIGHT, Math.ceil(bodyEnd + FOOTER_RESERVE));

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(WIDTH * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建信笺画布。');
  ctx.scale(scale, scale);

  drawPaperBackground(ctx, height, texture, pattern, grain);

  // Brand and heading
  drawLogo(ctx, logo, PAD_X, 82, 62);
  drawTextLine(ctx, 'LIANGZHU  ·  IMPRINTS OF TIME', PAD_X + 2, 170, {
    font: `500 11px ${latin}`,
    color: FAINT,
    spacing: '3.5px',
  });

  drawTextLine(ctx, '时光信笺', WIDTH - PAD_X, 128, {
    font: `400 30px ${ming}`,
    color: TEXT,
    align: 'right',
    spacing: '7px',
  });
  drawTextLine(ctx, 'LETTER OF MEMORY', WIDTH - PAD_X, 163, {
    font: `500 11px ${latin}`,
    color: FAINT,
    align: 'right',
    spacing: '4px',
  });

  ctx.save();
  ctx.strokeStyle = 'rgba(130, 101, 63, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(PAD_X, 236);
  ctx.lineTo(WIDTH - PAD_X, 236);
  ctx.stroke();
  ctx.restore();

  drawTextLine(ctx, LETTER_TYPE_LABEL[options.type], PAD_X, 296, {
    font: `500 27px ${serif}`,
    color: TEXT,
    spacing: '2px',
  });
  drawTextLine(ctx, `${LETTER_STYLE_LABEL[options.style]}  ·  来自《${options.memoryTitle.slice(0, 22)}${options.memoryTitle.length > 22 ? '……' : ''}》`, PAD_X, 332, {
    font: `400 15px ${sans}`,
    color: FAINT,
    spacing: '0.6px',
  });
  drawTextLine(ctx, formatChineseDate(options.date), WIDTH - PAD_X, 296, {
    font: `400 20px ${serif}`,
    color: MUTED,
    align: 'right',
    spacing: '1.6px',
  });
  drawTextLine(ctx, 'READ SLOWLY', WIDTH - PAD_X, 332, {
    font: `500 10px ${latin}`,
    color: FAINT,
    align: 'right',
    spacing: '3.2px',
  });

  // Body
  ctx.save();
  ctx.font = `400 ${BODY_FONT_SIZE}px ${serif}`;
  ctx.fillStyle = TEXT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  setLetterSpacing(ctx, '1.2px');

  let y = BODY_TOP;
  paragraphs.forEach((paragraph, paragraphIndex) => {
    paragraph.lines.forEach((line) => {
      ctx.fillText(line, PAD_X, y);
      y += BODY_LINE_HEIGHT;
    });
    if (paragraphIndex < paragraphs.length - 1) y += PARAGRAPH_GAP;
  });
  ctx.restore();

  // Footer
  const footerLineY = height - 194;
  ctx.save();
  ctx.strokeStyle = 'rgba(43, 37, 29, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD_X, footerLineY);
  ctx.lineTo(WIDTH - PAD_X, footerLineY);
  ctx.stroke();
  ctx.restore();

  drawTextLine(ctx, '一器藏千年，一念存时光。', PAD_X, height - 148, {
    font: `400 21px ${ming}`,
    color: MUTED,
    spacing: '2px',
  });
  drawTextLine(ctx, '良渚灵韵 · 时光印记', PAD_X, height - 116, {
    font: `500 14px ${serif}`,
    color: TEXT,
    spacing: '2.5px',
  });

  const generationText =
    options.generationMode === 'demo'
      ? '演示模式 · 由本机模板根据你写下的文字整理'
      : 'AI 辅助整理 · 请以你的真实感受为准';
  drawTextLine(
    ctx,
    `${generationText}${options.edited ? ' · 已手动编辑' : ''}`,
    PAD_X,
    height - 86,
    {
      font: `400 12px ${sans}`,
      color: FAINT,
      spacing: '0.3px',
    },
  );
  drawTextLine(ctx, '信笺为独立生成文本，不改动原始记忆记录。', PAD_X, height - 64, {
    font: `400 11px ${sans}`,
    color: FAINT,
    spacing: '0.2px',
  });

  drawSeal(ctx, WIDTH - PAD_X - 80, height - 152, options.artifactName.slice(-1));
  drawTextLine(ctx, options.artifactName, WIDTH - PAD_X - 104, height - 112, {
    font: `500 18px ${serif}`,
    color: TEXT,
    align: 'right',
    spacing: '1.5px',
  });
  drawTextLine(ctx, options.artifactSeriesLabel, WIDTH - PAD_X - 104, height - 86, {
    font: `500 10px ${latin}`,
    color: FAINT,
    align: 'right',
    spacing: '2.2px',
  });

  return canvas;
}

export async function canvasToJpegBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('信笺图片导出失败。'));
    }, 'image/jpeg', 0.94);
  });
}

export async function canvasToPreviewDataUrl(canvas: HTMLCanvasElement): Promise<string> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
  if (!blob) return canvas.toDataURL('image/jpeg', 0.9);
  const dataUrl = await blobToDataUrl(blob);
  return dataUrl;
}
