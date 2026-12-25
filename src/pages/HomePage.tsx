import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Brand } from '../components/Brand';
import { HomeIntro } from '../components/HomeIntro';
import { SeriesButton } from '../components/SeriesButton';
import { SquareCircleMark } from '../components/SquareCircleMark';
import { useArtifactPage } from '../context/ArtifactContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function HomePage() {
  const { artifact, cardId, links } = useArtifactPage();
  const age = artifact.basicInfo?.find((field) => field.label === '距今年代')?.value;
  const ageLabel = age ? (age.startsWith('约') ? `距今${age}` : `距今约 ${age}`) : '';
  const pending = artifact.contentStatus === 'pending';

  useDocumentMeta(
    `${artifact.name} · 良渚灵韵 时光印记`,
    `${artifact.summary} 一器藏千年，一念存时光。`,
  );

  return (
    <main className={`home texture-earth home--${artifact.slug}${pending ? ' home--pending' : ''}`}>
      <div className="home__light" aria-hidden="true" />
      <div className="home__grain" aria-hidden="true" />

      <header className="home__top">
        <Brand to={links.home} variant="light" size="sm" priority />
        <SeriesButton label={artifact.seriesLabel} />
      </header>

      <div className="home__layout">
        <section className="home__copy" aria-labelledby="home-title">
          <p className="home__product">
            <span className="home__product-mark" aria-hidden="true">
              <SquareCircleMark size={14} strokeWidth={1.35} />
            </span>
            <span>良渚灵韵 · 时光印记</span>
          </p>
          <h1 className="home__headline" id="home-title">
            <span>一器藏千年，</span>
            <span className="home__headline-second">一念存时光。</span>
          </h1>
          <p className="home__sub">
            穿越五千年的文明，
            <br />
            珍藏属于你的记忆。
          </p>
        </section>

        <section className="home__artifact" aria-labelledby="artifact-name">
          <div className="home__halo ambient-layer" aria-hidden="true" />
          <img
            className="home__pattern"
            src={artifact.visual.pattern}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
          />
          <div className="home__stage">
            <div className="home__plinth" aria-hidden="true" />
            <img
              className="home__object"
              src={artifact.visual.src}
              alt={artifact.visual.alt}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              draggable={false}
            />
            <div className="home__object-label">
              <span className="home__age">
                {pending ? (artifact.visual.note ?? '档案整理中') : ageLabel || artifact.tagline}
              </span>
              <h2 className="home__object-name" id="artifact-name">
                {artifact.name}
              </h2>
              <span className="home__object-en">{artifact.englishNameShort ?? artifact.englishName}</span>
            </div>
          </div>
        </section>

        <nav className="home__entries" aria-label="首页主要入口">
          <Link to={links.story} className="home-entry" aria-label="文物故事，听见来自五千年前的声音">
            <span className="home-entry__rule" aria-hidden="true" />
            <span className="home-entry__top">
              <span className="home-entry__index">01</span>
              <span className="home-entry__arrow" aria-hidden="true">
                <ArrowUpRight size={18} strokeWidth={1.35} />
              </span>
            </span>
            <span className="home-entry__title">文物故事</span>
            <span className="home-entry__english">STORIES OF THE PAST</span>
            <span className="home-entry__note">听见来自五千年前的声音</span>
          </Link>

          <Link to={links.memory} className="home-entry" aria-label="我的记忆，留下属于自己的时光印记">
            <span className="home-entry__rule" aria-hidden="true" />
            <span className="home-entry__top">
              <span className="home-entry__index">02</span>
              <span className="home-entry__arrow" aria-hidden="true">
                <ArrowUpRight size={18} strokeWidth={1.35} />
              </span>
            </span>
            <span className="home-entry__title">我的记忆</span>
            <span className="home-entry__english">MY MEMORIES</span>
            <span className="home-entry__note">留下属于自己的时光印记</span>
          </Link>
        </nav>
      </div>

      <footer className="home__footer" aria-label="NFC 识别状态">
        <span>{cardId ? `NFC · 卡片已识别 · ···· ${cardId.slice(-4)}` : 'NFC · DIGITAL CULTURAL COLLECTION'}</span>
      </footer>

      <HomeIntro artifact={artifact} />
    </main>
  );
}
