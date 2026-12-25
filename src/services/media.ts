import type { MemoryMedia } from '../types';
import { uid } from '../utils/ids';

export const MEDIA_LIMITS = {
  maxImages: 9,
  maxVideos: 1,
  maxImageBytes: 20 * 1024 * 1024,
  maxVideoBytes: 80 * 1024 * 1024,
  maxVideoSeconds: 180,
  maxImageEdge: 2200,
  thumbEdge: 720,
  videoPosterEdge: 720,
} as const;

export class MediaValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MediaValidationError';
  }
}

let webpSupport: boolean | null = null;

function supportsWebp(): boolean {
  if (webpSupport !== null) return webpSupport;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    webpSupport = canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    webpSupport = false;
  }
  return webpSupport;
}

function imageOutputType(): { type: string; extension: string; quality: number } {
  return supportsWebp()
    ? { type: 'image/webp', extension: 'webp', quality: 0.86 }
    : { type: 'image/jpeg', extension: 'jpg', quality: 0.86 };
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new MediaValidationError('影像压缩失败，请更换文件后重试。'));
      },
      type,
      quality,
    );
  });
}

function drawScaled(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  maxEdge: number,
): { canvas: HTMLCanvasElement; width: number; height: number } {
  const ratio = Math.min(1, maxEdge / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(1, Math.round(sourceWidth * ratio));
  const height = Math.max(1, Math.round(sourceHeight * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new MediaValidationError('当前浏览器无法处理图像，请更换浏览器后重试。');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, width, height);
  return { canvas, width, height };
}

function extFromMime(mime: string): string {
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('png')) return 'png';
  if (mime.includes('quicktime')) return 'mov';
  if (mime.includes('webm')) return 'webm';
  if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
  return 'bin';
}

function friendlyFileStem(name: string): string {
  return (name.replace(/\.[^.]+$/, '').trim() || 'memory').slice(0, 48);
}

export function validateImageFile(file: File): void {
  if (!file.type.startsWith('image/')) {
    throw new MediaValidationError('请选择图片文件（JPG、PNG、WebP 等）。');
  }
  if (file.size > MEDIA_LIMITS.maxImageBytes) {
    throw new MediaValidationError('单张图片不能超过 20 MB，请先压缩后再试。');
  }
}

export async function processImageFile(file: File): Promise<MemoryMedia> {
  validateImageFile(file);
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const { type, quality } = imageOutputType();
    const full = drawScaled(img, img.naturalWidth, img.naturalHeight, MEDIA_LIMITS.maxImageEdge);
    const blob = await canvasToBlob(full.canvas, type, quality);
    const thumb = drawScaled(img, img.naturalWidth, img.naturalHeight, MEDIA_LIMITS.thumbEdge);
    const thumbBlob = await canvasToBlob(thumb.canvas, type, 0.78);
    return {
      id: uid('img'),
      kind: 'image',
      name: friendlyFileStem(file.name),
      mime: blob.type || type,
      width: full.width,
      height: full.height,
      blob,
      thumb: thumbBlob,
    };
  } catch (error) {
    if (error instanceof MediaValidationError) throw error;
    throw new MediaValidationError('这张图片无法读取，可能格式不受支持。请更换 JPG 或 PNG 图片后重试。');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function validateVideoFile(file: File): void {
  if (!file.type.startsWith('video/')) {
    throw new MediaValidationError('请选择视频文件（推荐 MP4 / H.264）。');
  }
  if (file.size > MEDIA_LIMITS.maxVideoBytes) {
    throw new MediaValidationError('单个视频不能超过 80 MB，请先压缩后再试。');
  }
}

function waitForMediaEvent(target: HTMLMediaElement, event: string, timeoutMs = 18000): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error(`等待 ${event} 超时`));
    }, timeoutMs);
    const onSuccess = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('视频无法读取'));
    };
    const cleanup = () => {
      window.clearTimeout(timer);
      target.removeEventListener(event, onSuccess);
      target.removeEventListener('error', onError);
    };
    target.addEventListener(event, onSuccess, { once: true });
    target.addEventListener('error', onError, { once: true });
  });
}

export async function processVideoFile(file: File): Promise<MemoryMedia> {
  validateVideoFile(file);
  const url = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.preload = 'metadata';
  video.muted = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('muted', '');
  video.src = url;
  try {
    await waitForMediaEvent(video, 'loadedmetadata');
    const duration = Number.isFinite(video.duration) ? video.duration : undefined;
    if (duration !== undefined && duration > MEDIA_LIMITS.maxVideoSeconds) {
      throw new MediaValidationError('当前版本单个视频限制为 3 分钟，请剪辑后再试。');
    }
    const width = video.videoWidth || 0;
    const height = video.videoHeight || 0;
    let poster: Blob | undefined;
    if (width > 0 && height > 0) {
      try {
        const target = Math.min(1, Math.max(0.1, (duration ?? 2) * 0.18));
        video.currentTime = target;
        await waitForMediaEvent(video, 'seeked', 12000);
        const frame = drawScaled(video, width, height, MEDIA_LIMITS.videoPosterEdge);
        const { type, quality } = imageOutputType();
        poster = await canvasToBlob(frame.canvas, type, quality * 0.92);
      } catch {
        poster = undefined;
      }
    }
    return {
      id: uid('vid'),
      kind: 'video',
      name: friendlyFileStem(file.name),
      mime: file.type || 'video/mp4',
      width,
      height,
      duration,
      blob: file,
      poster,
    };
  } catch (error) {
    if (error instanceof MediaValidationError) throw error;
    throw new MediaValidationError('这段视频无法读取。请尝试转换为 MP4（H.264）格式后重新选择。');
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

export function formatDuration(seconds?: number): string {
  if (!seconds || !Number.isFinite(seconds)) return '时长未知';
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const remaining = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}

export function mediaKindLabel(kind: MemoryMedia['kind']): string {
  return kind === 'image' ? '图片' : '视频';
}

export function extensionForMime(mime: string): string {
  return extFromMime(mime);
}

export async function getStorageEstimate(): Promise<{ usage: number; quota: number; ratio: number } | null> {
  if (!navigator.storage?.estimate) return null;
  try {
    const estimate = await navigator.storage.estimate();
    const usage = estimate.usage ?? 0;
    const quota = estimate.quota ?? 0;
    return { usage, quota, ratio: quota > 0 ? usage / quota : 0 };
  } catch {
    return null;
  }
}

export function isQuotaError(error: unknown): boolean {
  return (
    (error instanceof DOMException &&
      (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED' || error.code === 22)) ||
    (error instanceof Error && /quota/i.test(error.message))
  );
}
