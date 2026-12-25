import { useMemo } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import type { MemoryEntry, MemoryMedia } from '../types';
import { formatDateDot, formatDateShort } from '../utils/date';
import { useObjectUrl } from '../hooks/useObjectUrl';
import { Reveal } from './Reveal';
import { LetterSeal } from './MomentIcons';

interface MemoryTimelineProps {
  entries: MemoryEntry[];
  onOpen: (memoryId: string) => void;
}

function excerptOf(body: string, max = 150): string {
  const clean = body.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max)}……` : clean;
}

function memoryKindLabel(entry: MemoryEntry): string {
  if (entry.media.some((item) => item.kind === 'video')) return '影像';
  if (entry.media.some((item) => item.kind === 'image')) return '图片';
  return '文字';
}

function TimelineThumb({ item }: { item: MemoryMedia }) {
  const coverUrl = useObjectUrl(item.thumb ?? item.poster ?? item.blob);
  if (!coverUrl) return null;
  const rawRatio = item.width > 0 && item.height > 0 ? item.width / item.height : 1.33;
  const aspectRatio = Math.min(1.65, Math.max(0.78, rawRatio));
  return (
    <span className={`timeline-thumb timeline-thumb--${item.kind}`} style={{ aspectRatio }}>
      <img
        src={coverUrl}
        alt={item.kind === 'video' ? `${item.name} 视频封面` : item.name}
        loading="lazy"
        decoding="async"
      />
      {item.kind === 'video' ? (
        <span className="timeline-thumb__play" aria-hidden="true">
          <Play size={16} strokeWidth={1.4} fill="currentColor" />
        </span>
      ) : null}
    </span>
  );
}

function MemoryCard({ entry, onOpen, index }: { entry: MemoryEntry; onOpen: (id: string) => void; index: number }) {
  const parts = formatDateShort(entry.date);
  const excerpt = excerptOf(entry.body);
  const hasLetter = Boolean(entry.letter);
  const media = entry.media;
  const leadKind = media[0]?.kind;
  const mediaClass = media.length > 1 ? 'memory-card__media--grid' : 'memory-card__media--single';

  return (
    <li className="timeline-item">
      <div className="timeline-date" aria-hidden="true">
        <span className="timeline-date__day">{parts.day}</span>
        <span className="timeline-date__month">{parts.year}.{parts.month}</span>
        <span className="timeline-date__time">{entry.time}</span>
      </div>
      <div className="timeline-rail" aria-hidden="true">
        <span
          className={`timeline-node${hasLetter ? ' has-letter' : ''}`}
          style={{ animationDelay: `${Math.min(index * 70, 280)}ms` }}
        />
      </div>
      <Reveal className="timeline-content" delay={Math.min(index * 40, 160)}>
        <article className={`memory-card${media.length ? ' memory-card--with-media' : ' memory-card--text'}${leadKind === 'video' ? ' memory-card--video' : ''}`}>
          <div className="memory-card__content">
            <div className="memory-card__copy">
              <div className="memory-card__meta">
                <span className="memory-card__date-mobile">
                  {formatDateDot(entry.date)} · {entry.time}
                </span>
                <span className="memory-card__kind">{memoryKindLabel(entry)}</span>
                {entry.mood ? (
                  <span className="memory-card__mood">
                    <span className="memory-card__mood-dot" aria-hidden="true" />
                    {entry.mood}
                  </span>
                ) : null}
                {hasLetter ? (
                  <span className="memory-card__letter">
                    <LetterSeal />
                    时光信笺
                  </span>
                ) : null}
              </div>
              <h3 className="memory-card__title">{entry.title}</h3>
              {excerpt ? <p className="memory-card__excerpt">{excerpt}</p> : null}
              {entry.place ? <p className="memory-card__place">{entry.place}</p> : null}
              <span className="memory-card__open">
                展开记忆 <ArrowUpRight size={15} strokeWidth={1.5} />
              </span>
            </div>

            {media.length ? (
              <div className={`memory-card__media ${mediaClass}`}>
                {media.slice(0, 4).map((item) => (
                  <TimelineThumb item={item} key={item.id} />
                ))}
                {media.length > 4 ? (
                  <span className="timeline-more">+{media.length - 4}</span>
                ) : null}
              </div>
            ) : null}
          </div>
          <button
            type="button"
            className="memory-card__hit"
            onClick={() => onOpen(entry.id)}
            aria-label={`查看记忆：${entry.title}，${formatDateDot(entry.date)}`}
          />
        </article>
      </Reveal>
    </li>
  );
}

export function MemoryTimeline({ entries, onOpen }: MemoryTimelineProps) {
  const groups = useMemo(() => {
    const sorted = [...entries].sort(
      (a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`) || b.createdAt - a.createdAt,
    );
    const map = new Map<string, MemoryEntry[]>();
    for (const entry of sorted) {
      const year = entry.date.slice(0, 4);
      const list = map.get(year) ?? [];
      list.push(entry);
      map.set(year, list);
    }
    return [...map.entries()].map(([year, list]) => ({ year, entries: list }));
  }, [entries]);

  return (
    <div className="timeline">
      {groups.map((group) => (
        <section className="timeline-year" key={group.year} aria-label={`${group.year} 年的记忆`}>
          <header className="timeline-year__head">
            <span className="timeline-year__number">{group.year}</span>
            <span className="timeline-year__label">YEAR</span>
          </header>
          <ol className="timeline-list">
            {group.entries.map((entry, index) => (
              <MemoryCard entry={entry} onOpen={onOpen} index={index} key={entry.id} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
