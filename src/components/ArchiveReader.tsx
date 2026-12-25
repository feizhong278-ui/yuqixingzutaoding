import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Expand } from 'lucide-react';
import type { Artifact } from '../types';
import type { ImageTarget } from '../types';
import { TaodingCrackDiagram } from './taoding/TaodingCrackDiagram';
import { TaodingFireDiagram } from './taoding/TaodingFireDiagram';
import { TaodingFormDiagram } from './taoding/TaodingFormDiagram';
import { Reveal } from './Reveal';
import { scrollBehaviorPreference } from '../utils/motion';

interface ArchiveReaderProps {
  artifact: Artifact;
  active: boolean;
  memoryHref: string;
  onOpenImage: (target: ImageTarget) => void;
}


export function ArchiveReader({ artifact, active, memoryHref, onOpenImage }: ArchiveReaderProps) {
  const sections = artifact.sections ?? [];
  const [activeSection, setActiveSection] = useState('archive-overview');

  const anchors = useMemo(() => {
    const list: Array<{ id: string; label: string }> = [];
    if (artifact.overview?.length || artifact.highlights?.length) {
      list.push({ id: 'archive-overview', label: '01 文物概览' });
    }
    if (artifact.basicInfo?.length) {
      list.push({ id: 'archive-basic', label: '02 基础档案' });
    }
    for (const section of sections) {
      list.push({ id: `archive-${section.id}`, label: `${section.number} ${section.title}` });
    }
    if (artifact.sources?.length) {
      list.push({ id: 'archive-sources', label: '07 资料来源' });
    }
    return list;
  }, [artifact, sections]);

  useEffect(() => {
    if (!active || anchors.length === 0) return;
    const elements = anchors
      .map((anchor) => document.getElementById(anchor.id))
      .filter((element): element is HTMLElement => Boolean(element));
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: 0 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [active, anchors]);

  const scrollTo = (id: string) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehaviorPreference(), block: 'start' });
  };

  const pending = artifact.contentStatus === 'pending';

  return (
    <div className="archive">
      <div className="archive__fade" aria-hidden="true" />
      <div className="archive__paper texture-paper">
        <div className="container archive__inner">
          <header className="archive-header">
            <div>
              <p className="eyebrow eyebrow--plain archive-kicker">THE ARCHIVE / 02</p>
              <h2>文物文化档案</h2>
            </div>
            <p className="archive-header__note">
              以项目研究资料先行整理。
              <br />
              完整馆藏档案与口播文稿待补。
            </p>
          </header>

          {pending ? (
            <div className="archive-research-note">
              <div className="archive-research-note__copy">
                <p className="eyebrow eyebrow--plain">RESEARCH PREVIEW</p>
                <h3>研究预览</h3>
                <p>{artifact.contentNotice ?? '完整馆藏档案与数字人口播文稿正在整理中。当前页面依据项目方提供的实物图像与研究资料，先行呈现器物形态、功能与数字 IP 设定。'}</p>
                <p>官方《文物档案》正文、器物尺寸、出土地点、收藏单位与口播文稿待项目方补充。</p>
              </div>
              <Link to={memoryHref} className="text-link text-link--dark">
                先记录我的故事 <ArrowRight size={15} strokeWidth={1.5} />
              </Link>
            </div>
          ) : null}

          <div className="archive-layout">
            <aside className="archive-toc" aria-label="档案目录">
              <p className="archive-toc__label">CONTENTS</p>
              <nav>
                {anchors.map((anchor) => (
                  <button
                    key={anchor.id}
                    type="button"
                    className={`archive-toc__item${activeSection === anchor.id ? ' is-active' : ''}`}
                    onClick={() => scrollTo(anchor.id)}
                  >
                    {anchor.label}
                  </button>
                ))}
              </nav>
            </aside>

            <div className="archive-main">
              {artifact.overview?.length || artifact.highlights?.length ? (
                <section className="archive-section archive-overview" id="archive-overview">
                  <SectionHeading number="01" kicker="OVERVIEW" title="文物概览" subtitle={artifact.heroLine} />
                  <Reveal>
                    <div className="overview-grid">
                      <div className="overview-media">
                        <button
                          type="button"
                          className="overview-plate"
                          onClick={() =>
                            onOpenImage({
                              src: artifact.visual.src,
                              alt: artifact.visual.alt,
                              title: artifact.officialName ?? artifact.name,
                              caption: artifact.visual.note,
                            })
                          }
                          aria-label={`查看${artifact.name}高清图片`}
                        >
                          <img src={artifact.visual.src} alt={artifact.visual.alt} loading="lazy" decoding="async" />
                          <span className="overview-plate__zoom">
                            <Expand size={14} strokeWidth={1.4} /> 查看细节
                          </span>
                        </button>
                        <p className="overview-caption">
                          {artifact.visual.note ?? '实物图像'}
                          <span>点击图片可放大查看</span>
                        </p>
                      </div>

                      <div className="overview-copy">
                        <p className="overview-name">{artifact.officialName ?? artifact.name}</p>
                        <p className="overview-english">{artifact.englishName}</p>
                        {artifact.overview?.map((paragraph, index) => (
                          <p key={paragraph} className={index === 0 ? 'overview-lead' : ''}>
                            {paragraph}
                          </p>
                        ))}
                        {artifact.overviewQuote ? <blockquote className="archive-quote">{artifact.overviewQuote}</blockquote> : null}
                      </div>
                    </div>

                    {artifact.highlights?.length ? (
                      <div className="highlights">
                        {artifact.highlights.map((highlight) => (
                          <div className="highlight" key={`${highlight.label}-${highlight.value}`}>
                            <p className="highlight__value">
                              {highlight.value}
                              {highlight.unit ? <span>{highlight.unit}</span> : null}
                            </p>
                            <p className="highlight__label">{highlight.label}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </Reveal>
                </section>
              ) : null}

              {artifact.basicInfo?.length ? (
                <section className="archive-section" id="archive-basic">
                  <SectionHeading number="02" kicker="BASIC RECORD" title="基础档案" subtitle="器物的身份与来处" />
                  <Reveal>
                    <dl className="basic-grid">
                      {artifact.basicInfo.map((field) => (
                        <div className="basic-item" key={field.label}>
                          <dt>{field.label}</dt>
                          <dd>{field.value}</dd>
                        </div>
                      ))}
                    </dl>
                    {artifact.basicInfoNote ? <p className="basic-note">{artifact.basicInfoNote}</p> : null}
                  </Reveal>
                </section>
              ) : null}

              {sections.map((section) => (
                <section className="archive-section" id={`archive-${section.id}`} key={section.id}>
                  <SectionHeading
                    number={section.number}
                    kicker={section.kicker}
                    title={section.title}
                    subtitle={section.subtitle}
                  />
                  <div className={`archive-section__body archive-body--${section.id}`}>
                    {section.id === 'shape' ? (
                      <>
                        <div className="shape-grid">
                          <Reveal className="section-prose">
                            {section.paragraphs.map((paragraph) => (
                              <p key={paragraph}>{paragraph}</p>
                            ))}
                            {section.quote ? <blockquote className="archive-quote">{section.quote}</blockquote> : null}
                          </Reveal>
                          {section.diagram === 'taoding-form' ? (
                            <Reveal delay={100}>
                              <TaodingFormDiagram
                                src={section.diagramSrc ?? artifact.visual.src}
                                caption={section.diagramCaption ?? '圆腹、三足与鱼鳍形足'}
                              />
                            </Reveal>
                          ) : null}
                        </div>
                        {section.details?.length ? (
                          <DetailGrid details={section.details} onOpenImage={onOpenImage} />
                        ) : null}
                      </>
                    ) : null}

                    {section.id === 'function' ? (
                      <div className="shape-grid">
                        <Reveal className="section-prose">
                          {section.paragraphs.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                          ))}
                          {section.quote ? <blockquote className="archive-quote">{section.quote}</blockquote> : null}
                        </Reveal>
                        {section.diagram === 'taoding-fire' ? (
                          <Reveal delay={100}>
                            <TaodingFireDiagram
                              src={section.diagramSrc ?? artifact.visual.src}
                              caption={section.diagramCaption ?? '三足之间 · 生火加热'}
                            />
                          </Reveal>
                        ) : null}
                      </div>
                    ) : null}

                    {section.id === 'gene' ? (
                      <div className="shape-grid">
                        <Reveal className="section-prose">
                          {section.paragraphs.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                          ))}
                          {section.quote ? <blockquote className="archive-quote">{section.quote}</blockquote> : null}
                        </Reveal>
                        {section.diagram === 'taoding-crack' ? (
                          <Reveal delay={100}>
                            <TaodingCrackDiagram caption={section.diagramCaption ?? '陶裂 · 从器物肌理到 IP 细节'} />
                          </Reveal>
                        ) : null}
                      </div>
                    ) : null}

                    {section.id === 'meaning' ? (
                      <Reveal className="section-prose section-prose--meaning">
                        {section.paragraphs.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                        {section.quote ? <blockquote className="archive-quote archive-quote--large">{section.quote}</blockquote> : null}
                      </Reveal>
                    ) : null}

                    {!['shape', 'function', 'gene', 'meaning'].includes(section.id) ? (
                      <Reveal className="section-prose">
                        {section.paragraphs.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                        {section.quote ? <blockquote className="archive-quote">{section.quote}</blockquote> : null}
                      </Reveal>
                    ) : null}
                  </div>
                </section>
              ))}

              {artifact.sources?.length ? (
                <section className="archive-section archive-sources" id="archive-sources">
                  <SectionHeading number="07" kicker="SOURCES & NOTES" title="资料来源" subtitle="关于这份档案的说明" />
                  <Reveal>
                    <ul className="source-list">
                      {artifact.sources.map((source, index) => (
                        <li key={source.label}>
                          <span className="source-list__index">{String(index + 1).padStart(2, '0')}</span>
                          <div>
                            <p>{source.label}</p>
                            <span>{source.note}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                </section>
              ) : null}
            </div>
          </div>
        </div>
        <ArchiveOutro memoryHref={memoryHref} />
      </div>
    </div>
  );
}

function DetailGrid({
  details,
  onOpenImage,
}: {
  details: NonNullable<Artifact['sections']>[number]['details'];
  onOpenImage: (target: ImageTarget) => void;
}) {
  if (!details?.length) return null;
  return (
    <div className="detail-grid">
      {details.map((detail, index) => (
        <Reveal key={detail.src} delay={index * 90}>
          <figure className="detail-figure">
            <button
              type="button"
              onClick={() =>
                onOpenImage({
                  src: detail.src,
                  alt: detail.alt,
                  title: detail.title,
                  caption: detail.caption,
                })
              }
              aria-label={`放大查看${detail.title}`}
            >
              <img src={detail.src} alt={detail.alt} loading="lazy" decoding="async" />
              <span className="detail-figure__zoom">
                <Expand size={13} strokeWidth={1.4} />
              </span>
            </button>
            <figcaption>
              <span>{detail.title}</span>
              <p>{detail.caption}</p>
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </div>
  );
}

function SectionHeading({
  number,
  kicker,
  title,
  subtitle,
}: {
  number: string;
  kicker: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="section-heading">
      <span className="section-heading__number">{number}</span>
      <div className="section-heading__copy">
        <p className="section-heading__kicker">{kicker}</p>
        <h3>{title}</h3>
      </div>
      {subtitle ? <p className="section-heading__subtitle">{subtitle}</p> : null}
    </header>
  );
}

function ArchiveOutro({ memoryHref }: { memoryHref: string }) {
  return (
    <section className="archive-outro">
      <div className="archive-outro__glow" aria-hidden="true" />
      <div className="container archive-outro__inner">
        <p className="eyebrow eyebrow--plain">FROM 5,300 YEARS AGO, TO YOU</p>
        <h2>
          它的故事，已经跨越了五千年。
          <br />
          <span>而你的故事，也值得被珍藏。</span>
        </h2>
        <Link to={memoryHref} className="btn archive-outro__button">
          记录我的故事 <ArrowRight size={16} strokeWidth={1.5} />
        </Link>
      </div>
    </section>
  );
}
