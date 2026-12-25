import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Maximize, Move, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { Dialog } from './Dialog';

interface ImageViewerProps {
  open: boolean;
  src?: string;
  alt?: string;
  title?: string;
  caption?: string;
  onClose: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface GestureState {
  distance: number;
  scale: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function ImageViewer({ open, src, alt = '', title, caption, onClose }: ImageViewerProps) {
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState<Point>({ x: 0, y: 0 });
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<GestureState | null>(null);

  const reset = useCallback(() => {
    setScale(1);
    setPos({ x: 0, y: 0 });
    pointers.current.clear();
    gesture.current = null;
  }, []);

  useEffect(() => {
    if (open) reset();
  }, [open, src, reset]);

  const zoomTo = (next: number) => {
    const clamped = clamp(next, MIN_SCALE, MAX_SCALE);
    setScale(clamped);
    if (clamped === 1) setPos({ x: 0, y: 0 });
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...pointers.current.values()];
    if (points.length === 1) {
      gesture.current = {
        distance: 0,
        scale,
        x: event.clientX,
        y: event.clientY,
        tx: pos.x,
        ty: pos.y,
      };
    } else if (points.length >= 2) {
      const [a, b] = points;
      gesture.current = {
        distance: distance(a, b),
        scale,
        x: 0,
        y: 0,
        tx: pos.x,
        ty: pos.y,
      };
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const points = [...pointers.current.values()];
    const state = gesture.current;
    if (!state) return;
    if (points.length >= 2 && state.distance > 0) {
      const nextScale = clamp((state.scale * distance(points[0], points[1])) / state.distance, MIN_SCALE, MAX_SCALE);
      setScale(nextScale);
      if (nextScale === 1) setPos({ x: 0, y: 0 });
    } else if (points.length === 1 && scale > 1) {
      setPos({
        x: state.tx + (event.clientX - state.x),
        y: state.ty + (event.clientY - state.y),
      });
    }
  };

  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    gesture.current = null;
    if (pointers.current.size === 0) return;
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      variant="lightbox"
      label={title ? `${title} · 图片预览` : '图片预览'}
      showClose={false}
      className="image-viewer-dialog"
    >
      <div className="lightbox">
        <header className="lightbox__bar">
          <div className="lightbox__heading">
            {title ? <p className="lightbox__title">{title}</p> : null}
            {caption ? <p className="lightbox__caption">{caption}</p> : null}
          </div>
          <button type="button" className="lightbox__close" onClick={onClose} aria-label="关闭图片预览">
            <X size={20} strokeWidth={1.5} />
          </button>
        </header>

        <div
          className={`lightbox__stage${scale > 1 ? ' is-zoomed' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onDoubleClick={() => (scale > 1 ? reset() : zoomTo(2))}
          onWheel={(event) => {
            if (scale <= 1) return;
            zoomTo(scale + (event.deltaY < 0 ? 0.2 : -0.2));
          }}
          role="presentation"
        >
          {src ? (
            <img
              className="lightbox__image"
              src={src}
              alt={alt}
              draggable={false}
              style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${scale})` }}
            />
          ) : (
            <p className="lightbox__empty">图片暂不可见</p>
          )}
        </div>

        <footer className="lightbox__toolbar">
          <span className="lightbox__hint">
            <Move size={13} strokeWidth={1.4} /> 双指缩放 · 拖动查看
          </span>
          <div className="lightbox__tools">
            <button type="button" onClick={() => zoomTo(scale - 0.5)} aria-label="缩小" disabled={scale <= MIN_SCALE}>
              <ZoomOut size={18} strokeWidth={1.5} />
            </button>
            <span className="lightbox__scale">{Math.round(scale * 100)}%</span>
            <button type="button" onClick={() => zoomTo(scale + 0.5)} aria-label="放大" disabled={scale >= MAX_SCALE}>
              <ZoomIn size={18} strokeWidth={1.5} />
            </button>
            <button type="button" onClick={reset} aria-label="恢复原始大小" disabled={scale === 1 && pos.x === 0 && pos.y === 0}>
              <RotateCcw size={17} strokeWidth={1.5} />
            </button>
            <span className="lightbox__tool-divider" aria-hidden="true" />
            <span className="lightbox__fit" aria-hidden="true">
              <Maximize size={15} strokeWidth={1.4} />
            </span>
          </div>
        </footer>
      </div>
    </Dialog>
  );
}
