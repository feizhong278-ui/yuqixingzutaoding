import { useCallback, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Clock3, PlayCircle } from 'lucide-react';
import { ArchiveReader } from '../components/ArchiveReader';
import { ImageViewer } from '../components/ImageViewer';
import { PageTopBar } from '../components/PageTopBar';
import { VideoPlayer } from '../components/VideoPlayer';
import { useArtifactPage } from '../context/ArtifactContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import type { ImageTarget } from '../types';
import { scrollBehaviorPreference } from '../utils/motion';

type StoryTab = 'ip' | 'archive';
const TAB_ORDER: StoryTab[] = ['ip', 'archive'];

export function StoriesPage() {
  const { artifact, links } = useArtifactPage();
  const [tab, setTab] = useState<StoryTab>('ip');
  const [image, setImage] = useState<ImageTarget | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const scrollPositions = useRef<Record<StoryTab, number | null>>({ ip: null, archive: null });
  const ipVideoReady = artifact.ip.status === 'ready' && Boolean(artifact.ip.video);
  const ipReserved = artifact.ip.status === 'reserved';
  const contentPending = artifact.contentStatus === 'pending';
  const detailImages = artifact.sections?.flatMap((section) => section.details ?? []) ?? [];
  const heroDetail =
    detailImages.find((detail) => detail.src === artifact.visual.heroDetailSrc) ??
    (detailImages.length > 0 ? detailImages[detailImages.length - 1] : null);

  useDocumentMeta(
    `${artifact.name} · 文物故事`,
    `${artifact.name}的文物故事、数字IP讲解与文物文化档案。${artifact.tagline}`,
  );

  const switchTab = useCallback(
    (next: StoryTab, options: { focus?: boolean; scrollToArchive?: boolean } = {}) => {
      if (next === tab) {
        if (options.scrollToArchive) document.getElementById('story-panel-archive')?.scrollIntoView({ behavior: scrollBehaviorPreference() });
        return;
      }
      const currentScroll = window.scrollY;
      scrollPositions.current[tab] = currentScroll;
      const tabsBar = tabsRef.current;
      const tabBarTop = tabsBar ? tabsBar.getBoundingClientRect().top + window.scrollY : 0;

      setTab(next);

      if (options.focus) {
        window.requestAnimationFrame(() => document.getElementById(`story-tab-${next}`)?.focus());
      }

      if (options.scrollToArchive) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            document.getElementById('story-panel-archive')?.scrollIntoView({ behavior: scrollBehaviorPreference(), block: 'start' });
          });
        });
        return;
      }

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const saved = scrollPositions.current[next];
          if (saved !== null) {
            window.scrollTo(0, saved);
          } else if (window.scrollY > tabBarTop && tabBarTop > 0) {
            // First visit to this tab from deep in the other one: surface it below the sticky tabs.
            window.scrollTo(0, tabBarTop);
          }
        });
      });
    },
    [tab],
  );

  const handleTabKeys = (event: KeyboardEvent<HTMLButtonElement>, current: StoryTab) => {
    const index = TAB_ORDER.indexOf(current);
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TAB_ORDER.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TAB_ORDER.length - 1;
    else return;
    event.preventDefault();
    const next = TAB_ORDER[nextIndex];
    switchTab(next, { focus: true });
  };

  return (
    <main className="page story-page">
      <PageTopBar
        backTo={links.home}
        title="文物故事"
        english="STORIES OF THE PAST"
        seriesLabel={artifact.seriesLabel}
        theme="dark"
      />

      <section className="story-hero">
        <div className="story-hero__glow" aria-hidden="true" />
        <div className="container story-hero__inner">
          <div className="story-hero__copy">
            <p className="story-hero__kicker">
              <span>器物有声</span>
              <span className="story-hero__kicker-en">VOICE OF THE ARTIFACT</span>
            </p>
            <div className="story-hero__title-row">
              <h1>{artifact.name}</h1>
              <div className="story-hero__latin">
                <span>{artifact.englishName}</span>
                <span className="story-hero__latin-rule" aria-hidden="true" />
                <span>{artifact.archiveCode}</span>
              </div>
            </div>
            <p className="story-hero__tagline">{artifact.tagline}</p>
            {contentPending ? <p className="story-hero__status">档案整理中 · 研究预览</p> : null}
          </div>
          <div className={`story-hero__aside${heroDetail ? ' story-hero__aside--detail' : ''}`} aria-hidden="true">
            <img src={heroDetail?.src ?? artifact.visual.src} alt="" loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

      <div className="story-tabs" ref={tabsRef}>
        <div className="container story-tabs__inner">
          <div className="story-tabs__rail" role="tablist" aria-label="文物故事内容">
            <button
              type="button"
              id="story-tab-ip"
              className={`story-tab${tab === 'ip' ? ' is-active' : ''}`}
              role="tab"
              aria-selected={tab === 'ip'}
              aria-controls="story-panel-ip"
              tabIndex={tab === 'ip' ? 0 : -1}
              onClick={() => switchTab('ip')}
              onKeyDown={(event) => handleTabKeys(event, 'ip')}
            >
              <span className="story-tab__index">01</span>
              <span className="story-tab__copy">
                <span className="story-tab__title">数字IP讲解</span>
                <span className="story-tab__english">DIGITAL IP</span>
              </span>
            </button>
            <button
              type="button"
              id="story-tab-archive"
              className={`story-tab${tab === 'archive' ? ' is-active' : ''}`}
              role="tab"
              aria-selected={tab === 'archive'}
              aria-controls="story-panel-archive"
              tabIndex={tab === 'archive' ? 0 : -1}
              onClick={() => switchTab('archive')}
              onKeyDown={(event) => handleTabKeys(event, 'archive')}
            >
              <span className="story-tab__index">02</span>
              <span className="story-tab__copy">
                <span className="story-tab__title">文物文化档案</span>
                <span className="story-tab__english">THE ARCHIVE</span>
              </span>
            </button>
            <span
              className="story-tabs__indicator"
              style={{ transform: `translateX(${tab === 'ip' ? 0 : 100}%)` }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div
        id="story-panel-ip"
        className="story-panel story-panel--ip"
        role="tabpanel"
        aria-labelledby="story-tab-ip"
        hidden={tab !== 'ip'}
      >
        <section className="ip-section">
          <div className="container ip-layout">
            <div className="ip-stage">
              {ipVideoReady && artifact.ip.video ? (
                <VideoPlayer video={artifact.ip.video} active={tab === 'ip'} speakerName={artifact.ip.name} artifactName={artifact.name} />
              ) : (
                <div
                  className={`ip-placeholder${ipReserved ? ' ip-placeholder--reserved' : ''}`}
                  role="status"
                  aria-label={ipReserved ? '数字人口播影像位已预留' : '数字IP角色与讲解影像待接入'}
                >
                  <div className="ip-placeholder__halo" aria-hidden="true" />
                  <span className="ip-placeholder__eyebrow">{ipReserved ? 'DIGITAL IP · RESERVED' : 'IP CHARACTER'}</span>
                  <span className="ip-placeholder__seal" aria-hidden="true">
                    {artifact.ip.name.slice(0, 1)}
                  </span>
                  <p className="ip-placeholder__name">{artifact.ip.name}</p>
                  <p className="ip-placeholder__note">{artifact.ip.pendingNote ?? '角色形象与讲解视频待接入。'}</p>
                  {ipReserved ? (
                    <>
                      <span className="ip-placeholder__slot">9:16 · 口播影像位</span>
                      {artifact.ip.voiceStyle ? <span className="ip-placeholder__voice">{artifact.ip.voiceStyle}</span> : null}
                    </>
                  ) : null}
                </div>
              )}
            </div>

            <div className="ip-copy">
              <div className="ip-name">
                <h2>{artifact.ip.name}</h2>
                {artifact.ip.englishName ? <span>{artifact.ip.englishName}</span> : null}
              </div>
              <p className="ip-role">
                <span className="accent-dot" style={{ ['--accent' as string]: artifact.visual.accent }} aria-hidden="true" />
                {artifact.ip.role}
              </p>

              {artifact.ip.quote ? (
                <blockquote className="ip-quote">“{artifact.ip.quote}”</blockquote>
              ) : null}
              {artifact.ip.intro ? <p className="ip-intro body-copy">{artifact.ip.intro}</p> : null}
              {!artifact.ip.quote && !artifact.ip.intro ? (
                <p className="ip-intro body-copy">
                  {artifact.ip.pendingNote ??
                    '这位数字讲解人的形象、声音与讲解影像正在制作中。待素材到位后，这里将出现属于它的数字讲述。'}
                </p>
              ) : null}

              {artifact.ip.transcript ? (
                <details className="ip-transcript">
                  <summary>
                    <span>{ipReserved ? '展开完整口播文稿' : '展开完整讲解文字'}</span>
                    <span className="ip-transcript__summary-en">TRANSCRIPT</span>
                  </summary>
                  <div className="ip-transcript__body">
                    {artifact.ip.transcript.split('\n\n').map((paragraph, index) => (
                      <p
                        key={paragraph}
                        className={
                          /^[一二三四五六七八九十]、/.test(paragraph)
                            ? 'ip-transcript__heading'
                            : index === 0
                              ? 'ip-transcript__title'
                              : undefined
                        }
                      >
                        {paragraph}
                      </p>
                    ))}
                    {artifact.ip.transcriptNote ? (
                      <p className="ip-transcript__note">{artifact.ip.transcriptNote}</p>
                    ) : null}
                  </div>
                </details>
              ) : null}

              <div className="ip-actions">
                <button
                  type="button"
                  className="btn btn--solid-light"
                  onClick={() => switchTab('archive', { scrollToArchive: true })}
                >
                  查看文物文化档案 <ArrowRight size={16} strokeWidth={1.5} />
                </button>
                <Link to={links.memory} className="text-link text-link--light">
                  记录我的故事 <ArrowUpRight size={15} strokeWidth={1.5} />
                </Link>
              </div>

              {ipVideoReady ? (
                <p className="ip-footnote">
                  <PlayCircle size={14} strokeWidth={1.4} /> 讲解影像约 {artifact.ip.video?.duration ?? 0} 秒
                </p>
              ) : ipReserved ? (
                <p className="ip-footnote ip-footnote--reserved">
                  <Clock3 size={14} strokeWidth={1.4} /> 数字人口播影像位已预留 · 待接入
                </p>
              ) : null}
            </div>
          </div>
        </section>
      </div>

      <div
        id="story-panel-archive"
        className="story-panel story-panel--archive"
        role="tabpanel"
        aria-labelledby="story-tab-archive"
        hidden={tab !== 'archive'}
      >
        <ArchiveReader
          artifact={artifact}
          active={tab === 'archive'}
          memoryHref={links.memory}
          onOpenImage={setImage}
        />
      </div>

      <ImageViewer
        open={Boolean(image)}
        src={image?.src}
        alt={image?.alt}
        title={image?.title}
        caption={image?.caption}
        onClose={() => setImage(null)}
      />
    </main>
  );
}
