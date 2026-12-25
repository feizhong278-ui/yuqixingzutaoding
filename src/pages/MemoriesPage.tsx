import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  HardDrive,
  LockKeyhole,
  RefreshCw,
} from 'lucide-react';
import { PageTopBar } from '../components/PageTopBar';
import { MemoryTimeline } from '../components/MemoryTimeline';
import { MemoryComposer, type ComposerMode } from '../components/MemoryComposer';
import { MemoryDetail } from '../components/MemoryDetail';
import { LetterStudio, type LetterIntent } from '../components/LetterStudio';
import { BackupDialog } from '../components/BackupDialog';
import { ImageViewer } from '../components/ImageViewer';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SquareCircleMark } from '../components/SquareCircleMark';
import { PenNibIcon, PhotoFrameIcon, VideoFrameIcon } from '../components/MomentIcons';
import { useArtifactPage } from '../context/ArtifactContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useToast } from '../components/Toast';
import type { ImageTarget, LetterRecord, MemoryEntry, MemoryRecord } from '../types';
import { deleteMemory, listMemoryEntries } from '../services/db';
import { getOwnerId } from '../services/identity';
import { getAiMode } from '../services/letter';
import { downloadBlob, safeFilenamePart } from '../utils/files';
import { buildMemoryAlbumHtml } from '../utils/memoryExport';
import { scrollBehaviorPreference } from '../utils/motion';

interface ComposerState {
  mode: ComposerMode;
  entryId?: string;
}

interface LetterState {
  memoryId: string;
  intent: LetterIntent;
  returnToDetail: boolean;
}

type LoadState = 'loading' | 'ready' | 'error';

export function MemoriesPage() {
  const { artifact, cardId, links } = useArtifactPage();
  const ownerId = useMemo(() => getOwnerId(), []);
  const { push } = useToast();
  const aiMode = getAiMode();
  const [entries, setEntries] = useState<MemoryEntry[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [loadError, setLoadError] = useState('');
  const [composer, setComposer] = useState<ComposerState | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [letter, setLetter] = useState<LetterState | null>(null);
  const [pendingDetail, setPendingDetail] = useState<string | null>(null);
  const [backupOpen, setBackupOpen] = useState(false);
  const [imageTarget, setImageTarget] = useState<ImageTarget | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [detailNotice, setDetailNotice] = useState<{ tone: 'info' | 'success' | 'error'; text: string } | null>(null);
  const [exporting, setExporting] = useState(false);

  useDocumentMeta(
    `${artifact.name} · 我的记忆`,
    `有些瞬间，值得被时间温柔收藏。在良渚灵韵记录与珍藏属于你的时光。`,
  );

  const refresh = useCallback(async (options: { initial?: boolean } = {}): Promise<void> => {
    if (options.initial) setLoadState('loading');
    try {
      const next = await listMemoryEntries(ownerId, artifact.slug);
      setEntries(next);
      setLoadState('ready');
      setLoadError('');
    } catch (error) {
      const message = error instanceof Error ? error.message : '无法读取本机记忆。';
      if (options.initial) {
        setLoadError(message);
        setLoadState('error');
      } else {
        push('读取记忆失败，请稍后重试。', 'error');
      }
    }
  }, [artifact.slug, ownerId, push]);

  useEffect(() => {
    void refresh({ initial: true });
  }, [refresh]);

  useEffect(() => {
    if (!pendingDetail || letter) return;
    setDetailId(pendingDetail);
    setPendingDetail(null);
  }, [pendingDetail, letter]);

  const detailEntry = detailId ? entries.find((entry) => entry.id === detailId) ?? null : null;
  const composerEntry = composer?.entryId ? entries.find((entry) => entry.id === composer.entryId) ?? null : null;
  const letterEntry = letter ? entries.find((entry) => entry.id === letter.memoryId) ?? null : null;
  const deleteEntry = deleteId ? entries.find((entry) => entry.id === deleteId) ?? null : null;
  const letterTarget = entries.find((entry) => entry.body.trim().length >= 2) ?? null;

  const openComposer = (mode: ComposerMode, entryId?: string) => {
    setDetailId(null);
    setDetailNotice(null);
    setComposer({ mode, entryId });
  };

  const handleComposerClose = () => {
    setComposer(null);
  };

  const handleComposerSaved = (record: MemoryRecord) => {
    const wasEdit = composer?.mode === 'edit';
    setComposer(null);
    if (wasEdit) {
      setDetailNotice({ tone: 'success', text: '修改已保存，时间轴已同步更新。' });
      void refresh().then(() => setDetailId(record.id));
      return;
    }
    void refresh().then(() => {
      push('记忆已保存。', 'success');
      window.requestAnimationFrame(() => {
        document.getElementById('memory-timeline')?.scrollIntoView({ behavior: scrollBehaviorPreference(), block: 'start' });
      });
    });
  };

  const handleDetailClose = () => {
    setDetailId(null);
    setDetailNotice(null);
  };

  const handleOpenLetter = (intent: LetterIntent) => {
    if (!detailEntry) return;
    setDetailId(null);
    setDetailNotice(null);
    setLetter({ memoryId: detailEntry.id, intent, returnToDetail: true });
  };

  const handleLetterClose = () => {
    if (!letter) return;
    const returnId = letter.returnToDetail ? letter.memoryId : null;
    setLetter(null);
    if (returnId) setPendingDetail(returnId);
  };

  const handleLetterSaved = (saved: LetterRecord) => {
    setEntries((current) =>
      current.map((entry) =>
        entry.id === saved.memoryId ? { ...entry, letterId: saved.id, letter: saved } : entry,
      ),
    );
  };

  const handleOpenLetterFromInvite = () => {
    if (!letterTarget) return;
    setLetter({
      memoryId: letterTarget.id,
      intent: letterTarget.letter ? 'regenerate' : 'create',
      returnToDetail: false,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    const id = deleteId;
    setDeleteId(null);
    try {
      await deleteMemory(ownerId, id);
      setDetailId(null);
      setDetailNotice(null);
      await refresh();
      push('这段记忆已从本机删除。', 'success');
    } catch (error) {
      setDetailNotice({
        tone: 'error',
        text: error instanceof Error ? `删除失败：${error.message}` : '删除失败，请稍后重试。',
      });
    }
  };

  const handleExport = async (entry: MemoryEntry) => {
    if (exporting) return;
    setExporting(true);
    setDetailNotice({ tone: 'info', text: '正在整理记忆册，请稍候…' });
    try {
      const html = await buildMemoryAlbumHtml(entry, artifact.name);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      downloadBlob(
        blob,
        `良渚灵韵-记忆-${safeFilenamePart(entry.title)}-${entry.date}.html`,
      );
      setDetailNotice({
        tone: 'success',
        text: '记忆册已导出为 HTML 文件，可用浏览器打开或打印为 PDF。原始视频仍保存在本机记忆中。',
      });
    } catch (error) {
      setDetailNotice({
        tone: 'error',
        text: error instanceof Error ? `导出失败：${error.message}` : '导出失败，请稍后重试。',
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="page memory-page texture-paper">
      <PageTopBar
        backTo={links.home}
        title="我的记忆"
        english="MY MEMORIES"
        seriesLabel={artifact.seriesLabel}
        theme="paper"
      />

      <header className="memory-hero">
        <div className="memory-hero__glow" aria-hidden="true" />
        <div className="container memory-hero__inner">
          <div className="memory-hero__copy">
            <p className="eyebrow eyebrow--plain memory-hero__eyebrow">
              MY MEMORIES <span>· 时光留痕</span>
            </p>
            <h1>我的记忆</h1>
            <p className="memory-hero__lead">有些瞬间，值得被时间温柔收藏。</p>
            <p className="memory-hero__sub">
              这里是你与 {artifact.name} 之间的私人记忆。没有公开的点赞与围观，只有你自己，和那些被认真留下的片刻。
            </p>
            {cardId ? (
              <p className="memory-hero__nfc">
                <span className="memory-hero__nfc-dot" aria-hidden="true" />
                NFC 实体卡已识别 · ···· {cardId.slice(-4)}
              </p>
            ) : null}
          </div>
          <Link
            to={links.story}
            className="memory-hero__artifact"
            aria-label={`查看${artifact.name}的文物故事`}
          >
            <span className="memory-hero__artifact-label">与这枚文物相连</span>
            <span className="memory-hero__artifact-plate">
              <img src={artifact.visual.src} alt={artifact.visual.alt} loading="lazy" decoding="async" />
            </span>
            <span className="memory-hero__artifact-name">
              {artifact.name} <em>· {artifact.seriesLabel}</em>
            </span>
            <span className="memory-hero__artifact-link">
              回到文物故事 <ArrowUpRight size={14} strokeWidth={1.4} />
            </span>
          </Link>
        </div>
      </header>

      <div className="memory-body">
        <div className="container">
          <section className="memory-create" aria-labelledby="create-title">
            <header className="memory-section-head">
              <div>
                <p className="eyebrow eyebrow--plain">CREATE A MEMORY</p>
                <h2 id="create-title">此刻，想留下些什么？</h2>
              </div>
              <p>文字、图片或视频，都可以成为这段时光的入口。</p>
            </header>

            <div className="create-grid">
              <button type="button" className="create-entry" onClick={() => openComposer('text')}>
                <span className="create-entry__top">
                  <span className="create-entry__index">01</span>
                  <span className="create-entry__arrow" aria-hidden="true">
                    <ArrowUpRight size={17} strokeWidth={1.4} />
                  </span>
                </span>
                <span className="create-entry__icon" aria-hidden="true">
                  <PenNibIcon />
                </span>
                <span className="create-entry__title">文字</span>
                <span className="create-entry__hint">写下此刻的心绪</span>
              </button>
              <button type="button" className="create-entry" onClick={() => openComposer('image')}>
                <span className="create-entry__top">
                  <span className="create-entry__index">02</span>
                  <span className="create-entry__arrow" aria-hidden="true">
                    <ArrowUpRight size={17} strokeWidth={1.4} />
                  </span>
                </span>
                <span className="create-entry__icon" aria-hidden="true">
                  <PhotoFrameIcon />
                </span>
                <span className="create-entry__title">图片</span>
                <span className="create-entry__hint">留下眼前的画面</span>
              </button>
              <button type="button" className="create-entry" onClick={() => openComposer('video')}>
                <span className="create-entry__top">
                  <span className="create-entry__index">03</span>
                  <span className="create-entry__arrow" aria-hidden="true">
                    <ArrowUpRight size={17} strokeWidth={1.4} />
                  </span>
                </span>
                <span className="create-entry__icon" aria-hidden="true">
                  <VideoFrameIcon />
                </span>
                <span className="create-entry__title">视频</span>
                <span className="create-entry__hint">留住一段影像</span>
              </button>
            </div>

            <p className="create-note">
              <LockKeyhole size={14} strokeWidth={1.4} />
              记录只会保存在这台设备的浏览器中，你可以随时导出备份。
            </p>
          </section>

          <section className="letter-invite" aria-labelledby="letter-invite-title">
            <div className="letter-invite__glow" aria-hidden="true" />
            <div className="letter-invite__copy">
              <p className="eyebrow eyebrow--plain">TIME LETTER · 时光信笺</p>
              <h2 id="letter-invite-title">
                让今天的记忆，
                <br />
                成为写给未来的一封信。
              </h2>
              <p>
                信笺仅依据你写下的文字整理，不虚构未发生的事。
                {aiMode === 'demo'
                  ? '当前为演示模式，内容只在本机生成，不会上传。'
                  : '使用 AI 辅助时，会在发送前明确展示将发送的文字并征求你的同意。'}
              </p>
              {letterTarget ? (
                <p className="letter-invite__target">
                  基于《{letterTarget.title}》{letterTarget.letter ? '重新生成' : '生成'}。
                </p>
              ) : entries.length ? (
                <p className="letter-invite__target">请先为一段记忆写下文字，再生成时光信笺。</p>
              ) : (
                <p className="letter-invite__target">先记录一段记忆，再让今天的片刻成为一封写给未来的信。</p>
              )}
              <button
                type="button"
                className="btn letter-invite__button"
                onClick={handleOpenLetterFromInvite}
                disabled={!letterTarget}
              >
                生成时光信笺 <ArrowRight size={16} strokeWidth={1.5} />
              </button>
            </div>
            <div className="letter-invite__visual" aria-hidden="true">
              <div className="invite-sheet">
                <span className="invite-sheet__brand">良渚灵韵</span>
                <span className="invite-sheet__kicker">LETTER OF MEMORY</span>
                <span className="invite-sheet__title">时光信笺</span>
                <span className="invite-sheet__line" />
                <span className="invite-sheet__mark">
                  <SquareCircleMark size={54} strokeWidth={0.9} />
                </span>
                <span className="invite-sheet__quote">一器藏千年，一念存时光。</span>
                <span className="invite-sheet__seal">笺</span>
              </div>
              <div className="invite-sheet-shadow" />
            </div>
          </section>

          <section className="memory-timeline" id="memory-timeline" aria-labelledby="timeline-title">
            <header className="memory-section-head memory-section-head--timeline">
              <div>
                <p className="eyebrow eyebrow--plain">MOMENTS IN TIME</p>
                <h2 id="timeline-title">时光足迹</h2>
                <p className="memory-section-head__lead">那些被你珍藏的日子。</p>
              </div>
              <div className="timeline-controls">
                <span className="timeline-count">
                  {loadState === 'loading' ? '正在读取本机记忆…' : `共 ${entries.length} 段记忆`}
                </span>
                <button
                  type="button"
                  className="timeline-manage"
                  onClick={() => setBackupOpen(true)}
                  aria-label="打开记忆管理，导出或导入备份"
                >
                  <HardDrive size={16} strokeWidth={1.4} />
                  整理与备份
                </button>
              </div>
            </header>

            {loadState === 'error' ? (
              <div className="memory-state memory-state--error" role="alert">
                <p className="eyebrow eyebrow--plain">MEMORY UNAVAILABLE</p>
                <h3>本地记忆暂时无法读取</h3>
                <p>{loadError || '当前浏览器未提供可用的本地存储。'}</p>
                <div className="memory-state__actions">
                  <button type="button" className="btn btn--solid-dark btn--sm" onClick={() => void refresh({ initial: true })}>
                    <RefreshCw size={15} strokeWidth={1.5} /> 重新读取
                  </button>
                  <span>请确认浏览器允许本站使用本地存储。</span>
                </div>
              </div>
            ) : loadState === 'loading' ? (
              <div className="timeline-skeleton" role="status" aria-label="正在读取记忆">
                {[0, 1, 2].map((item) => (
                  <div className="timeline-skeleton__row" key={item}>
                    <span className="timeline-skeleton__date" />
                    <span className="timeline-skeleton__line" />
                    <div className="timeline-skeleton__card">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                ))}
              </div>
            ) : entries.length === 0 ? (
              <div className="memory-empty">
                <img className="memory-empty__pattern" src={artifact.visual.pattern} alt="" aria-hidden="true" loading="lazy" />
                <div className="memory-empty__mark" aria-hidden="true">
                  <SquareCircleMark size={82} strokeWidth={0.9} />
                </div>
                <p className="eyebrow eyebrow--plain">YOUR FIRST PAGE</p>
                <h3>这里还没有留下你的故事。</h3>
                <p>从今天开始，收藏一段属于自己的时光。</p>
                <button type="button" className="btn btn--solid-dark" onClick={() => openComposer('text')}>
                  记录第一段记忆 <PenNibIcon size={18} />
                </button>
              </div>
            ) : (
              <MemoryTimeline entries={entries} onOpen={setDetailId} />
            )}
          </section>

          <section className="memory-local-note" aria-label="本地存储说明">
            <span className="memory-local-note__icon" aria-hidden="true">
              <LockKeyhole size={20} strokeWidth={1.4} />
            </span>
            <div>
              <h3>这些记忆，保存在本机</h3>
              <p>
                当前记忆保存在本设备的浏览器中。清除浏览器数据、卸载浏览器或更换设备可能导致记录丢失。你可以随时导出完整备份，保存到自己的硬盘中。
              </p>
            </div>
            <div className="memory-local-note__actions">
              <button type="button" className="btn btn--sm" onClick={() => setBackupOpen(true)}>
                <Download size={15} strokeWidth={1.5} /> 导出完整备份
              </button>
            </div>
          </section>
        </div>
      </div>

      {composer ? (
        <MemoryComposer
          open
          mode={composer.mode}
          entry={composerEntry}
          ownerId={ownerId}
          artifactSlug={artifact.slug}
          artifactName={artifact.name}
          cardId={cardId}
          onClose={handleComposerClose}
          onSaved={handleComposerSaved}
        />
      ) : null}

      {detailEntry ? (
        <MemoryDetail
          entry={detailEntry}
          open
          notice={detailNotice}
          exporting={exporting}
          onClose={handleDetailClose}
          onEdit={() => {
            setDetailId(null);
            setDetailNotice(null);
            setComposer({ mode: 'edit', entryId: detailEntry.id });
          }}
          onDelete={() => setDeleteId(detailEntry.id)}
          onOpenImage={setImageTarget}
          onExport={() => void handleExport(detailEntry)}
          onOpenLetter={handleOpenLetter}
        />
      ) : null}

      {letter && letterEntry ? (
        <LetterStudio
          open
          entry={letterEntry}
          intent={letter.intent}
          artifact={artifact}
          ownerId={ownerId}
          returnLabel={letter.returnToDetail ? '返回记忆详情' : '返回记忆页'}
          onClose={handleLetterClose}
          onSaved={handleLetterSaved}
        />
      ) : null}

      <BackupDialog
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        ownerId={ownerId}
        memoryCount={entries.length}
        onImported={() => void refresh()}
        onCleared={() => {
          setDetailId(null);
          setComposer(null);
          setLetter(null);
          void refresh();
        }}
      />

      {imageTarget ? (
        <ImageViewer
          open
          src={imageTarget.src}
          alt={imageTarget.alt}
          title={imageTarget.title}
          caption={imageTarget.caption}
          onClose={() => setImageTarget(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteEntry)}
        title="删除这段记忆？"
        message={
          <span>
            删除后，这段记忆的文字{deleteEntry?.media.length ? '、图片、视频' : ''}
            {deleteEntry?.letter ? '与信笺' : ''}都会从本机移除，无法恢复。
          </span>
        }
        confirmLabel="删除记忆"
        cancelLabel="保留"
        tone="danger"
        onConfirm={() => void handleDeleteConfirm()}
        onCancel={() => setDeleteId(null)}
      />

    </main>
  );
}
