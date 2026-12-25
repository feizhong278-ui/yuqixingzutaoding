import { useState } from 'react';
import {
  Download,
  Expand,
  LoaderCircle,
  Pencil,
  Play,
  Sparkles,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import type { ImageTarget, MemoryEntry, MemoryMedia } from '../types';
import { LETTER_TYPE_LABEL } from '../data/options';
import { formatDateReadable } from '../utils/date';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { Dialog } from './Dialog';
import { LetterSeal } from './MomentIcons';

interface MemoryDetailProps {
  entry: MemoryEntry | null;
  open: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenImage: (target: ImageTarget) => void;
  onExport: () => void;
  onOpenLetter: (intent: 'create' | 'view' | 'regenerate') => void;
  notice?: { tone: 'info' | 'success' | 'error'; text: string } | null;
  exporting?: boolean;
}

function DetailImage({
  item,
  onOpenImage,
}: {
  item: MemoryMedia;
  onOpenImage: (target: ImageTarget) => void;
}) {
  const url = useObjectUrl(item.blob);
  if (!url) return null;
  return (
    <button
      type="button"
      className="memory-detail__image"
      onClick={() =>
        onOpenImage({
          src: url,
          alt: item.name,
          title: item.name,
          caption: item.caption,
        })
      }
      aria-label={`查看高清图片 ${item.name}`}
    >
      <img src={url} alt={item.name} loading="lazy" decoding="async" />
      <span className="memory-detail__image-zoom" aria-hidden="true">
        <Expand size={14} strokeWidth={1.4} />
      </span>
    </button>
  );
}

function DetailVideo({ item }: { item: MemoryMedia }) {
  const url = useObjectUrl(item.blob);
  const poster = useObjectUrl(item.poster ?? null);
  if (!url) return null;
  return (
    <figure className="memory-detail__video">
      <video src={url} poster={poster || undefined} controls playsInline preload="metadata" />
      <figcaption>
        <span>
          <Play size={13} strokeWidth={1.4} /> 视频
        </span>
        {item.caption ? <p>{item.caption}</p> : null}
      </figcaption>
    </figure>
  );
}

export function MemoryDetail({
  entry,
  open,
  onClose,
  onEdit,
  onDelete,
  onOpenImage,
  onExport,
  onOpenLetter,
  notice,
  exporting = false,
}: MemoryDetailProps) {
  const [showFullBody, setShowFullBody] = useState(false);
  if (!entry) return null;

  const images = entry.media.filter((item) => item.kind === 'image');
  const videos = entry.media.filter((item) => item.kind === 'video');
  const letter = entry.letter;
  const bodyLong = entry.body.length > 420;
  const body = !bodyLong || showFullBody ? entry.body : `${entry.body.slice(0, 420)}……`;

  return (
    <Dialog open={open} onClose={onClose} variant="sheet" label={`记忆：${entry.title}`} className="memory-detail-dialog">
      <article className="memory-detail">
        <header className="memory-detail__head">
          <p className="eyebrow eyebrow--plain memory-detail__eyebrow">MEMORY · {entry.date.replaceAll('-', ' . ')}</p>
          <div className="memory-detail__meta">
            <span>{formatDateReadable(entry.date, entry.time)}</span>
            {entry.mood ? (
              <span className="memory-detail__mood">
                <span className="memory-detail__mood-dot" aria-hidden="true" />
                {entry.mood}
              </span>
            ) : null}
            {entry.place ? <span>{entry.place}</span> : null}
          </div>
          <h2>{entry.title}</h2>
        </header>

        {entry.body ? (
          <div className="memory-detail__body-wrap">
            <p className="memory-detail__body">{body}</p>
            {bodyLong ? (
              <button type="button" className="memory-detail__more" onClick={() => setShowFullBody((value) => !value)}>
                {showFullBody ? '收起正文' : '展开全文'}
              </button>
            ) : null}
          </div>
        ) : null}

        {images.length ? (
          <section className="memory-detail__media" aria-label="图片">
            <div className={`memory-detail__gallery${images.length === 1 ? ' memory-detail__gallery--single' : ''}`}>
              {images.map((item) => (
                <DetailImage item={item} key={item.id} onOpenImage={onOpenImage} />
              ))}
            </div>
            {images.some((item) => item.caption) ? (
              <div className="memory-detail__captions">
                {images
                  .filter((item) => item.caption)
                  .map((item) => (
                    <p key={item.id}>
                      <span>{item.name}</span>
                      {item.caption}
                    </p>
                  ))}
              </div>
            ) : null}
          </section>
        ) : null}

        {videos.length ? (
          <section className="memory-detail__videos" aria-label="视频">
            {videos.map((item) => (
              <DetailVideo item={item} key={item.id} />
            ))}
          </section>
        ) : null}

        <section className={`memory-detail__letter${letter ? ' has-letter' : ''}`} aria-label="时光信笺">
          {letter ? (
            <>
              <div className="memory-detail__letter-head">
                <span className="memory-detail__letter-seal">
                  <LetterSeal />
                </span>
                <div>
                  <p className="eyebrow eyebrow--plain">TIME LETTER</p>
                  <h3>{LETTER_TYPE_LABEL[letter.type]}</h3>
                </div>
                <p className="memory-detail__letter-date">{formatDateReadable(entry.date)}</p>
              </div>
              <p className="memory-detail__letter-excerpt">
                {letter.content.length > 208 ? `${letter.content.slice(0, 208)}……` : letter.content}
              </p>
              <div className="memory-detail__letter-actions">
                <button type="button" className="btn btn--text memory-detail__letter-link" onClick={() => onOpenLetter('view')}>
                  查看完整信笺 <ArrowRight size={14} strokeWidth={1.5} />
                </button>
                <button type="button" className="btn btn--text memory-detail__letter-link" onClick={() => onOpenLetter('regenerate')}>
                  重新生成
                </button>
              </div>
            </>
          ) : (
            <div className="memory-detail__letter-empty">
              <span className="memory-detail__spark" aria-hidden="true">
                <Sparkles size={18} strokeWidth={1.3} />
              </span>
              <div>
                <p className="eyebrow eyebrow--plain">TIME LETTER</p>
                <h3>让今天的记忆，成为写给未来的一封信。</h3>
                <p>仅依据你写下的文字整理，不会改动你的原始记录。</p>
              </div>
              <button type="button" className="btn btn--solid-dark" onClick={() => onOpenLetter('create')}>
                生成时光信笺 <ArrowRight size={15} strokeWidth={1.5} />
              </button>
            </div>
          )}
        </section>

        {notice ? (
          <p className={`memory-detail__notice memory-detail__notice--${notice.tone}`} role={notice.tone === 'error' ? 'alert' : 'status'}>
            {notice.text}
          </p>
        ) : null}

        <footer className="memory-detail__actions">
          <button type="button" className="memory-detail__action" onClick={onEdit}>
            <Pencil size={15} strokeWidth={1.4} /> 编辑记忆
          </button>
          <button type="button" className="memory-detail__action" onClick={onExport} disabled={exporting}>
            {exporting ? <LoaderCircle size={15} className="spin" /> : <Download size={15} strokeWidth={1.4} />} 导出记忆
          </button>
          <button type="button" className="memory-detail__action memory-detail__action--danger" onClick={onDelete}>
            <Trash2 size={15} strokeWidth={1.4} /> 删除
          </button>
        </footer>
      </article>
    </Dialog>
  );
}
