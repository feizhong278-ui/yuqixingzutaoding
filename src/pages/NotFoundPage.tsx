import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { defaultArtifact } from '../data/artifacts';
import { MAIN_SITE } from '../data/series';
import { Brand } from '../components/Brand';
import { SquareCircleMark } from '../components/SquareCircleMark';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta('未找到文物 · 良渚灵韵', '这枚文物尚未进入良渚灵韵的文物序列。');
  const home = `/artifact/${defaultArtifact.slug}`;

  return (
    <main className="not-found texture-earth">
      <div className="not-found__atmosphere" aria-hidden="true" />
      <header className="not-found__header">
        <Link to={home} aria-label="良渚灵韵首页">
          <Brand variant="light" size="sm" />
        </Link>
      </header>
      <section className="not-found__inner">
        <div className="not-found__mark" aria-hidden="true">
          <SquareCircleMark size={96} strokeWidth={0.9} />
        </div>
        <p className="eyebrow eyebrow--plain">404 · NOT IN THE ARCHIVE</p>
        <h1>这枚文物，尚未进入序列。</h1>
        <p className="not-found__copy">
          也许链接有误，也许它还在前往数字展厅的路上。你可以回到鱼鳍形足陶鼎的专题页，或前往「良渚灵韵」主站继续浏览。
        </p>
        <div className="not-found__actions">
          <Link to={home} className="btn btn--solid-light">
            回到鱼鳍形足陶鼎 <ArrowUpRight size={16} strokeWidth={1.5} />
          </Link>
          <Link to={`${home}/story`} className="btn btn--text">
            先读一段故事
          </Link>
          <a href={MAIN_SITE} className="btn btn--text" target="_blank" rel="noreferrer">
            前往良渚灵韵主站 <ArrowUpRight size={15} strokeWidth={1.5} />
          </a>
        </div>
      </section>
    </main>
  );
}
