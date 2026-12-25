import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Expand,
  LoaderCircle,
  LockKeyhole,
  Pencil,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import type { Artifact, LetterRecord, LetterStyle, LetterType, MemoryEntry } from '../types';
import {
  GENERATION_MODE_LABEL,
  LETTER_STYLES,
  LETTER_STYLE_LABEL,
  LETTER_TYPES,
  LETTER_TYPE_LABEL,
} from '../data/options';
import {
  generateLetter,
  getAiMode,
} from '../services/letter';
import { saveLetter } from '../services/db';
import { countTextLength } from '../utils/date';
import { downloadBlob, safeFilenamePart } from '../utils/files';
import { canvasToJpegBlob, renderLetterCanvas, canvasToPreviewDataUrl } from '../utils/letterCanvas';
import { uid } from '../utils/ids';
import { Dialog } from './Dialog';
import { ConfirmDialog } from './ConfirmDialog';
import { ImageViewer } from './ImageViewer';

export type LetterIntent = 'create' | 'view' | 'regenerate';

interface LetterStudioProps {
  open: boolean;
  entry: MemoryEntry | null;
  intent: LetterIntent;
  artifact: Artifact;
  ownerId: string;
  returnLabel?: string;
  onClose: () => void;
  onSaved: (letter: LetterRecord) => void;
}

type StudioStep = 'configure' | 'generating' | 'result';

function chooseDefaultType(entry: MemoryEntry): LetterType {
  return entry.letter?.type ?? 'future-self';
}

function chooseDefaultStyle(entry: MemoryEntry): LetterStyle {
  return entry.letter?.style ?? 'natural';
}

export function LetterStudio({
  open,
  entry,
  intent,
  artifact,
  ownerId,
  returnLabel = '返回记忆',
  onClose,
  onSaved,
}: LetterStudioProps) {
  const aiMode = getAiMode();
  const baseId = useId();
  const generationToken = useRef(0);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  const [step, setStep] = useState<StudioStep>('configure');
  const [letterType, setLetterType] = useState<LetterType>('future-self');
  const [letterStyle, setLetterStyle] = useState<LetterStyle>('natural');
  const [content, setContent] = useState('');
  const [generationMode, setGenerationMode] = useState<'demo' | 'remote'>(aiMode);
  const [model, setModel] = useState<string | undefined>(undefined);
  const [edited, setEdited] = useState(false);
  const [savedLetter, setSavedLetter] = useState<LetterRecord | null>(null);
  const [dirty, setDirty] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [previewDataUrl, setPreviewDataUrl] = useState('');
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [confirm, setConfirm] = useState<'close' | 'regenerate' | null>(null);

  const memoryTextReady = Boolean(entry && countTextLength(entry.body) >= 2);

  useEffect(() => {
    if (!open || !entry) return;
    generationToken.current += 1;
    const existing = entry.letter ?? null;
    setSavedLetter(existing);
    setContent(existing?.content ?? '');
    setLetterType(chooseDefaultType(entry));
    setLetterStyle(chooseDefaultStyle(entry));
    setGenerationMode(existing?.generationMode ?? aiMode);
    setModel(existing?.model);
    setEdited(existing?.edited ?? false);
    setDirty(false);
    setConsent(false);
    setError(null);
    setNotice(null);
    setEditorOpen(false);
    setPreviewDataUrl('');
    setRenderError(false);
    setRendering(false);
    setViewerOpen(false);
    setConfirm(null);
    setStep(existing && intent === 'view' ? 'result' : 'configure');
    // Reinitialise only when the studio is opened or another memory is targeted;
    // saving a letter must not reset the panel the user is currently working in.
  }, [open, entry?.id, intent, aiMode]);

  useEffect(() => {
    if (!editorOpen) return;
    const element = editorRef.current;
    if (element) {
      element.focus();
      element.setSelectionRange(element.value.length, element.value.length);
    }
  }, [editorOpen]);

  useEffect(() => {
    if (!open || step !== 'result' || !entry || !content.trim()) {
      setPreviewDataUrl('');
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setRendering(true);
      setRenderError(false);
      void renderLetterCanvas(
        {
          content,
          type: letterType,
          style: letterStyle,
          date: entry.date,
          memoryTitle: entry.title,
          artifactName: artifact.name,
          artifactSeriesLabel: artifact.seriesLabel,
          artifactPattern: artifact.visual.pattern,
          generationMode,
          edited,
        },
        1,
      )
        .then((canvas) => canvasToPreviewDataUrl(canvas))
        .then((url) => {
          if (cancelled) return;
          setPreviewDataUrl(url);
        })
        .catch(() => {
          if (!cancelled) setRenderError(true);
        })
        .finally(() => {
          if (!cancelled) setRendering(false);
        });
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, step, entry, content, letterType, letterStyle, generationMode, edited, artifact]);

  if (!entry) return null;

  const transmissionPreview = [
    `文物：${artifact.name}`,
    `信笺类型：${LETTER_TYPE_LABEL[letterType]}`,
    `文案风格：${LETTER_STYLE_LABEL[letterStyle]}`,
    `记忆标题：${entry.title}`,
    `记录日期：${entry.date} ${entry.time}`,
    entry.place ? `地点：${entry.place}` : '地点：未填写',
    entry.mood ? `心情：${entry.mood}` : '心情：未填写',
    '正文：',
    entry.body,
  ].join('\n');

  const resetForConfigure = () => {
    const saved = savedLetter;
    setContent(saved?.content ?? '');
    setEdited(saved?.edited ?? false);
    setDirty(false);
    setEditorOpen(false);
    setConsent(false);
    setError(null);
    setNotice(null);
    setStep('configure');
  };

  const startGeneration = async () => {
    if (!memoryTextReady) {
      setError('信笺仅依据文字生成，请先在记忆里写下一点文字。');
      return;
    }
    if (aiMode === 'remote' && !consent) {
      setError('请先确认同意将文字发送至 AI 服务。');
      return;
    }
    const requestType = letterType;
    const requestStyle = letterStyle;
    const token = generationToken.current + 1;
    generationToken.current = token;
    setError(null);
    setNotice(null);
    setStep('generating');

    const minimumWait = new Promise<void>((resolve) => window.setTimeout(resolve, 900));
    try {
      const [result] = await Promise.all([
        generateLetter(
          {
            memory: {
              title: entry.title,
              body: entry.body,
              date: entry.date,
              time: entry.time,
              place: entry.place,
              mood: entry.mood,
            },
            artifactName: artifact.name,
          },
          requestType,
          requestStyle,
        ),
        minimumWait,
      ]);
      if (generationToken.current !== token) return;
      setContent(result.content);
      setGenerationMode(result.mode);
      setModel(result.model);
      setEdited(false);
      setDirty(true);
      setStep('result');
    } catch (generationError) {
      if (generationToken.current !== token) return;
      setError(
        generationError instanceof Error
          ? generationError.message
          : '信笺生成失败，请稍后再试。',
      );
      setStep('configure');
    }
  };

  const handleContentChange = (value: string) => {
    setContent(value);
    setEdited(true);
    setDirty(true);
    setNotice(null);
    setError(null);
  };

  const handleSave = async () => {
    if (!content.trim() || saving) return;
    if (!memoryTextReady) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    const now = Date.now();
    const letter: LetterRecord = {
      id: savedLetter?.id ?? uid('letter'),
      memoryId: entry.id,
      ownerId,
      artifactSlug: artifact.slug,
      type: letterType,
      style: letterStyle,
      content: content.trim(),
      createdAt: savedLetter?.createdAt ?? now,
      updatedAt: now,
      generationMode,
      model,
      edited,
    };
    try {
      await saveLetter(letter);
      setSavedLetter(letter);
      setContent(letter.content);
      setDirty(false);
      setNotice('信笺已保存。你可以在记忆详情与时间轴中再次打开它。');
      onSaved(letter);
    } catch (saveError) {
      setError(saveError instanceof Error ? `保存信笺失败：${saveError.message}` : '保存信笺失败，请稍后再试。');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    if (!content.trim() || exporting) return;
    setExporting(true);
    setError(null);
    setNotice(null);
    try {
      const canvas = await renderLetterCanvas(
        {
          content,
          type: letterType,
          style: letterStyle,
          date: entry.date,
          memoryTitle: entry.title,
          artifactName: artifact.name,
          artifactSeriesLabel: artifact.seriesLabel,
          artifactPattern: artifact.visual.pattern,
          generationMode,
          edited,
        },
        2,
      );
      const blob = await canvasToJpegBlob(canvas);
      downloadBlob(blob, `良渚灵韵-时光信笺-${safeFilenamePart(LETTER_TYPE_LABEL[letterType])}-${entry.date}.jpg`);
      setNotice('高清信笺图片已开始下载（2400px 宽 JPEG，长文会自动扩展为长图）。');
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : '导出信笺图片失败，请稍后重试。');
    } finally {
      setExporting(false);
    }
  };

  const requestClose = () => {
    if (step === 'generating') {
      generationToken.current += 1;
      onClose();
      return;
    }
    if (step === 'result' && dirty) {
      setConfirm('close');
      return;
    }
    onClose();
  };

  const requestRegenerate = () => {
    if (step !== 'result') return;
    if (dirty) {
      setConfirm('regenerate');
      return;
    }
    resetForConfigure();
  };

  const closeLabel = returnLabel;
  const modeLabel =
    step === 'result' ? GENERATION_MODE_LABEL[generationMode] : GENERATION_MODE_LABEL[aiMode];
  const emptyContent = !content.trim();

  const headerStyle = { '--studio-progress': step === 'configure' ? '0%' : step === 'generating' ? '50%' : '100%' } as CSSProperties;

  return (
    <>
      <Dialog
        open={open}
        onClose={requestClose}
        variant="studio"
        label="时光信笺"
        showClose={false}
        className="letter-studio-dialog"
      >
        <div className="studio">
          <header className="studio-bar">
            <button type="button" className="studio-bar__back" onClick={requestClose} aria-label={closeLabel}>
              <ArrowLeft size={18} strokeWidth={1.5} />
              <span>{closeLabel}</span>
            </button>
            <div className="studio-bar__title">
              <span>时光信笺</span>
              <em>LETTER OF MEMORY</em>
            </div>
            <span className="studio-bar__mode">
              <span className="studio-bar__mode-dot" aria-hidden="true" />
              {modeLabel}
            </span>
            <span className="studio-bar__progress" style={headerStyle} aria-hidden="true" />
          </header>

          <div className="studio-body">
            {step === 'configure' ? (
              <div className="studio-config">
                <section className="studio-config__intro">
                  <p className="eyebrow eyebrow--plain">A LETTER THROUGH TIME</p>
                  <h2>
                    让今天的记忆，
                    <br />
                    成为写给未来的一封信。
                  </h2>
                  <p className="studio-config__lead">
                    信笺只依据你写下的文字整理，不虚构人物、地点与事件，也不会声称分析过图片或视频。
                  </p>
                  <div className="studio-memory-card">
                    <span className="studio-memory-card__mark" aria-hidden="true">
                      <LockKeyhole size={14} strokeWidth={1.4} />
                    </span>
                    <p className="studio-memory-card__date">
                      {entry.date} · {entry.time}
                    </p>
                    <h3>{entry.title}</h3>
                    <p>{entry.body.length > 180 ? `${entry.body.slice(0, 180)}……` : entry.body || '尚未写下正文。'}</p>
                  </div>
                  <p className="studio-config__fine">
                    <LockKeyhole size={13} strokeWidth={1.4} />
                    原始记忆不会被改写。生成的信笺会作为独立内容保存。
                  </p>
                </section>

                <section className="studio-config__settings" aria-label="信笺设置">
                  <fieldset className="letter-choice-group">
                    <legend>
                      <span className="letter-choice-group__index">01</span>
                      信笺类型
                    </legend>
                    <div className="letter-choice-grid">
                      {LETTER_TYPES.map((option) => (
                        <label key={option.id} className={`letter-choice${letterType === option.id ? ' is-selected' : ''}`}>
                          <input
                            type="radio"
                            name={`${baseId}-type`}
                            checked={letterType === option.id}
                            onChange={() => setLetterType(option.id)}
                          />
                          <span className="letter-choice__mark" aria-hidden="true" />
                          <span className="letter-choice__copy">
                            <span className="letter-choice__title">{option.label}</span>
                            <span className="letter-choice__hint">{option.hint}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="letter-choice-group">
                    <legend>
                      <span className="letter-choice-group__index">02</span>
                      文案风格
                    </legend>
                    <div className="letter-choice-grid">
                      {LETTER_STYLES.map((option) => (
                        <label key={option.id} className={`letter-choice${letterStyle === option.id ? ' is-selected' : ''}`}>
                          <input
                            type="radio"
                            name={`${baseId}-style`}
                            checked={letterStyle === option.id}
                            onChange={() => setLetterStyle(option.id)}
                          />
                          <span className="letter-choice__mark" aria-hidden="true" />
                          <span className="letter-choice__copy">
                            <span className="letter-choice__title">{option.label}</span>
                            <span className="letter-choice__hint">{option.hint}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {aiMode === 'demo' ? (
                    <div className="letter-mode-note">
                      <span className="letter-mode-note__label">演示模式</span>
                      <p>
                        当前没有连接 AI 服务。信笺将在本机根据你写下的文字组合生成，不会上传任何内容。
                      </p>
                    </div>
                  ) : (
                    <div className="letter-mode-note letter-mode-note--remote">
                      <span className="letter-mode-note__label">AI 辅助 · 需要你确认</span>
                      <p>
                        生成时，以下文字会发送至 AI 服务。我们不会发送图片、视频、本机档案代号或 NFC 卡片编号。
                      </p>
                      <details className="letter-transmission">
                        <summary>查看将发送的文字</summary>
                        <pre>{transmissionPreview}</pre>
                      </details>
                      <label className="letter-consent">
                        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                        <span>我同意将以上文字发送至 AI 服务，仅用于生成本次时光信笺。</span>
                      </label>
                    </div>
                  )}

                  {!memoryTextReady ? (
                    <p className="studio-error" role="alert">
                      <AlertCircle size={15} strokeWidth={1.5} /> 信笺仅依据文字生成，请先在记忆里写下一点文字。
                    </p>
                  ) : null}
                  {error ? (
                    <p className="studio-error" role="alert">
                      <AlertCircle size={15} strokeWidth={1.5} /> {error}
                    </p>
                  ) : null}

                  <div className="studio-config__actions">
                    {savedLetter ? (
                      <p className="studio-config__existing">这是一封已保存的信笺。生成并保存后，会更新当前版本。</p>
                    ) : null}
                    <button
                      type="button"
                      className="btn btn--solid-light studio-generate-button"
                      onClick={() => void startGeneration()}
                      disabled={!memoryTextReady || (aiMode === 'remote' && !consent)}
                    >
                      <Sparkles size={16} strokeWidth={1.5} />
                      生成时光信笺
                      <ArrowRight size={16} strokeWidth={1.5} />
                    </button>
                  </div>
                </section>
              </div>
            ) : null}

            {step === 'generating' ? (
              <div className="studio-generating" role="status" aria-live="polite">
                <svg className="studio-generating__shape" viewBox="0 0 220 220" fill="none" aria-hidden="true">
                  <rect x="18" y="18" width="184" height="184" pathLength="1" />
                  <circle cx="110" cy="110" r="64" pathLength="1" />
                  <rect x="58" y="58" width="104" height="104" pathLength="1" />
                  <circle cx="110" cy="110" r="22" pathLength="1" />
                </svg>
                <p className="eyebrow eyebrow--plain">WRITING THROUGH TIME</p>
                <h2>正在整理这一天的字句</h2>
                <p className="studio-generating__note">
                  {aiMode === 'remote' ? '正在等待 AI 服务返回…' : '正在本机生成 · 不会上传内容'}
                </p>
              </div>
            ) : null}

            {step === 'result' ? (
              <div className="studio-result">
                <section className="studio-result__preview" aria-label="信笺预览">
                  <div className="letter-preview-frame">
                    {previewDataUrl ? (
                      <>
                        <img
                          src={previewDataUrl}
                          alt={`${LETTER_TYPE_LABEL[letterType]}的时光信笺预览`}
                          className="letter-preview-image"
                        />
                        <button
                          type="button"
                          className="letter-preview-open"
                          onClick={() => setViewerOpen(true)}
                          aria-label="查看信笺大图"
                        >
                          <Expand size={14} strokeWidth={1.4} /> 查看大图
                        </button>
                        {rendering ? (
                          <span className="letter-preview-rendering" role="status">
                            <LoaderCircle size={14} className="spin" /> 重新排版中
                          </span>
                        ) : null}
                      </>
                    ) : (
                      <div className="letter-preview-loading" role="status">
                        {renderError ? (
                          <>
                            <AlertCircle size={22} strokeWidth={1.4} />
                            <p>信笺预览暂时无法生成。你仍可保存文字，或稍后重试。</p>
                          </>
                        ) : (
                          <>
                            <LoaderCircle size={22} className="spin" />
                            <p>正在排版信笺…</p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </section>

                <aside className="studio-result__rail">
                  <p className="eyebrow eyebrow--plain">YOUR TIME LETTER</p>
                  <h2>{LETTER_TYPE_LABEL[letterType]}</h2>
                  <p className="studio-result__meta">
                    {LETTER_STYLE_LABEL[letterStyle]} · {GENERATION_MODE_LABEL[generationMode]}
                    {edited ? ' · 已编辑' : ''}
                  </p>
                  <p className="studio-result__note">
                    信笺为独立生成文本，不改动你的原始记忆记录。保存后可随时回到这里继续编辑。
                  </p>

                  {notice ? (
                    <p className="studio-notice studio-notice--success" role="status">
                      <Check size={15} strokeWidth={1.6} /> {notice}
                    </p>
                  ) : null}
                  {error ? (
                    <p className="studio-notice studio-notice--error" role="alert">
                      <AlertCircle size={15} strokeWidth={1.5} /> {error}
                    </p>
                  ) : null}

                  <div className="studio-result__actions">
                    <button
                      type="button"
                      className="btn btn--solid-light"
                      onClick={() => void handleSave()}
                      disabled={saving || emptyContent || (Boolean(savedLetter) && !dirty)}
                    >
                      {saving ? <LoaderCircle size={16} className="spin" /> : <Save size={16} strokeWidth={1.5} />}
                      {savedLetter && !dirty ? '已保存' : '保存信笺'}
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => void handleExport()}
                      disabled={exporting || emptyContent}
                    >
                      {exporting ? <LoaderCircle size={16} className="spin" /> : <Download size={16} strokeWidth={1.5} />}
                      导出高清图片
                    </button>
                  </div>

                  <div className="studio-result__secondary">
                    <button
                      type="button"
                      className="studio-text-button"
                      onClick={() => setEditorOpen((value) => !value)}
                    >
                      <Pencil size={14} strokeWidth={1.5} />
                      {editorOpen ? '收起文字编辑' : '编辑文字'}
                    </button>
                    <button type="button" className="studio-text-button" onClick={requestRegenerate}>
                      <RefreshCw size={14} strokeWidth={1.5} />
                      重新生成
                    </button>
                  </div>

                  {editorOpen ? (
                    <div className="letter-editor">
                      <div className="letter-editor__label">
                        <label htmlFor={`${baseId}-letter-content`}>信笺文字</label>
                        <span>{countTextLength(content)} 字</span>
                      </div>
                      <textarea
                        ref={editorRef}
                        id={`${baseId}-letter-content`}
                        value={content}
                        rows={12}
                        maxLength={1200}
                        onChange={(event) => handleContentChange(event.target.value)}
                        placeholder="写下一封属于你的信…"
                      />
                      <p>修改会实时反映到左侧信笺。AI 生成的文字来自你所提供的记忆，不会替代原始记录。</p>
                    </div>
                  ) : null}

                  <div className="studio-result__fine">
                    <p>
                      <LockKeyhole size={13} strokeWidth={1.4} /> 内容仅保存在本设备浏览器中。
                    </p>
                    <p>
                      <Check size={13} strokeWidth={1.5} /> 导出会自动适配长文本，自动扩展画布。
                    </p>
                  </div>
                </aside>
              </div>
            ) : null}
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={confirm === 'close'}
        title="信笺尚未保存"
        message="当前信笺有未保存的修改。离开后，这次修改不会覆盖已保存的信笺。"
        confirmLabel="离开"
        cancelLabel="继续编辑"
        onConfirm={() => {
          setConfirm(null);
          onClose();
        }}
        onCancel={() => setConfirm(null)}
      />

      <ConfirmDialog
        open={confirm === 'regenerate'}
        title="重新生成信笺？"
        message="当前未保存的修改会被放弃，返回设置后可以重新选择类型与风格。已保存的版本不会丢失。"
        confirmLabel="返回设置"
        cancelLabel="继续编辑"
        onConfirm={() => {
          setConfirm(null);
          resetForConfigure();
        }}
        onCancel={() => setConfirm(null)}
      />

      <ImageViewer
        open={viewerOpen}
        src={previewDataUrl}
        alt="时光信笺预览"
        title={`${LETTER_TYPE_LABEL[letterType]} · 时光信笺`}
        caption="导出的高清图片会保存为 1200px 宽的竖版信笺；长文会自动扩展画布。"
        onClose={() => setViewerOpen(false)}
      />
    </>
  );
}
