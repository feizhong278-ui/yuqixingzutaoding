import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { seriesCards } from '../data/series';
import { getBoundCard } from '../services/identity';
import { Dialog } from './Dialog';
import { assetPath } from '../utils/assets';

interface SeriesDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function SeriesDrawer({ open, onClose }: SeriesDrawerProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentSlug = /^\/artifact\/([^/]+)/.exec(location.pathname)?.[1];

  const go = (slug: string, externalUrl?: string) => {
    const cardId = getBoundCard(slug);
    onClose();
    if (externalUrl) {
      window.location.assign(cardId ? `${externalUrl}?card=${encodeURIComponent(cardId)}` : externalUrl);
      return;
    }
    if (slug === currentSlug) return;
    navigate(cardId ? `/artifact/${slug}?card=${encodeURIComponent(cardId)}` : `/artifact/${slug}`);
  };

  return (
    <Dialog open={open} onClose={onClose} variant="side" label="文物系列" className="series-drawer">
      <div className="series-drawer__inner">
        <header className="series-drawer__head">
          <p className="eyebrow eyebrow--plain">THE FIVE IMPRINTS</p>
          <h2 className="series-drawer__title">文物系列</h2>
          <p className="series-drawer__lead">
            一器一世界。五张卡片，五段被时间保存的故事。
          </p>
        </header>

        <ol className="series-list">
          {seriesCards.map((artifact) => {
            const isCurrent = artifact.slug === currentSlug;
            const boundCard = getBoundCard(artifact.slug);
            const statusLabel = isCurrent ? '当前专题' : artifact.contentStatus === 'complete' ? '主站已开放' : '整理中';
            const isExternal = Boolean(artifact.externalUrl);
            return (
              <li key={artifact.slug}>
                <button
                  type="button"
                  className={`series-item${isCurrent ? ' is-current' : ''}${isExternal ? ' series-item--external' : ''}`}
                  onClick={() => go(artifact.slug, artifact.externalUrl)}
                  aria-current={isCurrent ? 'page' : undefined}
                  aria-label={
                    isCurrent
                      ? `当前正在浏览${artifact.name}专题页`
                      : isExternal
                        ? `前往良渚灵韵主站浏览${artifact.name}`
                        : `进入${artifact.name}数字空间`
                  }
                >
                  <span className="series-item__index">{String(artifact.order).padStart(2, '0')}</span>
                  <span className={`series-item__thumb series-item__thumb--${artifact.contentStatus}`}>
                    <img src={assetPath(artifact.thumb)} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="series-item__copy">
                    <span className="series-item__name">{artifact.name}</span>
                    <span className="series-item__english">{artifact.englishName}</span>
                    <span className="series-item__meta">
                      <span>{artifact.ipName} · 数字讲解人</span>
                      <span className={`series-item__status series-item__status--${isCurrent ? 'current' : artifact.contentStatus}`}>
                        {statusLabel}
                      </span>
                    </span>
                    {boundCard ? (
                      <span className="series-item__nfc">NFC · {boundCard}</span>
                    ) : null}
                  </span>
                  <span className="series-item__arrow" aria-hidden="true">
                    <ArrowUpRight size={18} strokeWidth={1.4} />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <footer className="series-drawer__foot">
          <p>鱼鳍形足陶鼎为本专题页；其余四件请前往「良渚灵韵」主站继续浏览。</p>
          <p className="series-drawer__foot-en">LIANGZHU · IMPRINTS OF TIME</p>
        </footer>
      </div>
    </Dialog>
  );
}
