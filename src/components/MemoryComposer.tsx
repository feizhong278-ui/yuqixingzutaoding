import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  Camera,
  ChevronLeft,
  ChevronRight,
  Film,
  ImagePlus,
  LoaderCircle,
  Play,
  Trash2,
  Video,
} from 'lucide-react';
import type { MemoryEntry, MemoryMedia, MemoryRecord } from '../types';
import { MOODS } from '../data/options';
import { useObjectUrl } from '../hooks/useObjectUrl';
import {
  MEDIA_LIMITS,
  formatBytes,
  formatDuration,
  isQuotaError,
  processImageFile,
  processVideoFile,
} from '../services/media';
import {
  deleteDraftMedia,
  deleteDraftMeta,
  draftKey,
  loadDraftMedia,
  loadDraftMeta,
  saveDraftMedia,
  saveDraftMeta,
  saveMemory,
} from '../services/db';
import { countTextLength, formatClock, nowParts } from '../utils/date';
import { Dialog } from './Dialog';
import { ConfirmDialog } from './ConfirmDialog';
import { ImageViewer } from './ImageViewer';

export type ComposerMode = 'text' | 'image' | 'video' | 'edit';

interface MemoryComposerProps {
  open: boolean;
  mode: ComposerMode;
  entry?: MemoryEntry | null;
  ownerId: string;
  artifactSlug: string;
  artifactName: string;
  cardId?: string;
  onClose: () => void;
  onSaved: (record: MemoryRecord) => void;
}

interface DraftFields {
  title: string;
  body: string;
  date: string;
  time: string;
  place: string;
  mood: string;
}

const EMPTY_FIELDS = (): DraftFields => {
  const now = nowParts();
  return { title: '', body: '', date: now.date, time: now.time, place: '', mood: '' };
};

function fieldsFromEntry(entry: MemoryEntry): DraftFields {
  return {
    title: entry.title,
    body: entry.body,
    date: entry.date,
    time: entry.time,
    place: entry.place ?? '',
    mood: entry.mood ?? '',
  };
}

function hasMeaningfulContent(fields: DraftFields, items: MemoryMedia[]): boolean {
  return Boolean(fields.title.trim() || fields.body.trim() || fields.place.trim() || fields.mood || items.length);
}

export function MemoryComposer({
  open,
  mode,
  entry,
  ownerId,
  artifactSlug,
  artifactName,
  cardId,
  onClose,
  onSaved,
}: MemoryComposerProps) {
  const isEdit = mode === 'edit' && Boolean(entry);
  const today = nowParts().date;
  const baseId = useId();
  const imageGalleryRef = useRef<HTMLInputElement>(null);
  const imageCameraRef = useRef<HTMLInputElement>(null);
  const videoGalleryRef = useRef<HTMLInputElement>(null);
  const videoCameraRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const [fields, setFields] = useState<DraftFields>(EMPTY_FIELDS);
  const [items, setItems] = useState<MemoryMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [restoredDraft, setRestoredDraft] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);
  const [draftError, setDraftError] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [processing, setProcessing] = useState<'image' | 'video' | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<'close-create' | 'discard-edit' | null>(null);
  const [previewImage, setPreviewImage] = useState<MemoryMedia | null>(null);
  const [previewVideo, setPreviewVideo] = useState<MemoryMedia | null>(null);

  const itemsRef = useRef<MemoryMedia[]>([]);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const previewImageUrl = useObjectUrl(previewImage?.blob ?? null);
  const previewVideoUrl = useObjectUrl(previewVideo?.blob ?? null);
  const previewPosterUrl = useObjectUrl(previewVideo?.poster ?? null);

  const copy = useMemo(() => {
    if (isEdit) {
      return {
        title: '修改这段记忆',
        lead: '更新文字、日期或影像。保存后，时间轴会同步变化。',
        eyebrow: 'EDIT MEMORY',
      };
    }
    if (mode === 'image') {
      return {
        title: '收录影像',
        lead: '先选择图片，再为它写下标题和一句说明。',
        eyebrow: 'A MOMENT IN PICTURES',
      };
    }
    if (mode === 'video') {
      return {
        title: '收录影像',
        lead: '先选择视频，再为它写下标题和一句说明。',
        eyebrow: 'A MOMENT IN MOTION',
      };
    }
    return {
      title: '写下此刻',
      lead: '一段文字，也可以成为一封写给未来的信。',
      eyebrow: 'A MOMENT TO KEEP',
    };
  }, [isEdit, mode]);

  const meaningful = hasMeaningfulContent(fields, items);
  const imageCount = items.filter((item) => item.kind === 'image').length;
  const hasVideo = items.some((item) => item.kind === 'video');
  const key = draftKey(ownerId, artifactSlug);

  const updateField = <K extends keyof DraftFields>(field: K, value: DraftFields[K]) => {
    setFields((current) => ({ ...current, [field]: value }));
    setDirty(true);
    setFieldError(null);
  };

  const persistMediaDraft = useCallback(
    async (next: MemoryMedia[]) => {
      if (isEdit) return;
      try {
        await saveDraftMedia({ id: key, items: next, updatedAt: Date.now() });
      } catch {
        setDraftError(true);
      }
    },
    [isEdit, key],
  );

  const commitItems = useCallback(
    (next: MemoryMedia[]) => {
      itemsRef.current = next;
      setItems(next);
      setDirty(true);
      setFieldError(null);
      void persistMediaDraft(next);
    },
    [persistMediaDraft],
  );

  // Load an existing memory or a saved draft each time the sheet opens.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setInitialized(false);
    setNotice(null);
    setFieldError(null);
    setConfirm(null);
    setRestoredDraft(false);
    setDraftError(false);
    setDirty(false);
    setPreviewImage(null);
    setPreviewVideo(null);
    setDraftSavedAt(null);

    const load = async () => {
      if (mode === 'edit' && entry) {
        if (cancelled) return;
        setFields(fieldsFromEntry(entry));
        itemsRef.current = entry.media;
        setItems(entry.media);
        setLoading(false);
        setInitialized(true);
        return;
      }

      try {
        const [meta, media] = await Promise.all([loadDraftMeta(ownerId, artifactSlug), loadDraftMedia(ownerId, artifactSlug)]);
        if (cancelled) return;
        if (meta || media?.items.length) {
          setFields(
            meta
              ? {
                  title: meta.title,
                  body: meta.body,
                  date: meta.date,
                  time: meta.time,
                  place: meta.place ?? '',
                  mood: meta.mood ?? '',
                }
              : EMPTY_FIELDS(),
          );
          itemsRef.current = media?.items ?? [];
          setItems(media?.items ?? []);
          setRestoredDraft(true);
          setDraftSavedAt(meta?.updatedAt ?? media?.updatedAt ?? null);
        } else {
          setFields(EMPTY_FIELDS());
          itemsRef.current = [];
          setItems([]);
        }
      } catch {
        if (cancelled) return;
        setFields(EMPTY_FIELDS());
        itemsRef.current = [];
        setItems([]);
        setDraftError(true);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setInitialized(true);
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [open, mode, entry, ownerId, artifactSlug]);

  // Debounced text draft autosave.
  useEffect(() => {
    if (!open || isEdit || !initialized) return;
    if (!meaningful) {
      const cleanupTimer = window.setTimeout(() => {
        void deleteDraftMeta(ownerId, artifactSlug).catch(() => undefined);
        void deleteDraftMedia(ownerId, artifactSlug).catch(() => undefined);
        setDraftSavedAt(null);
      }, 900);
      return () => window.clearTimeout(cleanupTimer);
    }
    const timer = window.setTimeout(async () => {
      try {
        await saveDraftMeta({
          id: key,
          ownerId,
          artifactSlug,
          ...fields,
          updatedAt: Date.now(),
        });
        setDraftSavedAt(Date.now());
        setDraftError(false);
      } catch {
        setDraftError(true);
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [open, isEdit, initialized, meaningful, fields, ownerId, artifactSlug, key, items.length]);

  const persistDraftNow = useCallback(async (): Promise<boolean> => {
    if (isEdit) return true;
    if (!meaningful) {
      setNotice('还没有可以保存的草稿内容。');
      return false;
    }
    try {
      const timestamp = Date.now();
      await saveDraftMeta({
        id: key,
        ownerId,
        artifactSlug,
        ...fields,
        updatedAt: timestamp,
      });
      await saveDraftMedia({ id: key, items: itemsRef.current, updatedAt: timestamp });
      setDraftSavedAt(timestamp);
      setDraftError(false);
      return true;
    } catch {
      setDraftError(true);
      setNotice('草稿未能保存。请检查浏览器是否还有可用空间。');
      return false;
    }
  }, [artifactSlug, fields, isEdit, key, meaningful, ownerId]);

  const discardDraft = async () => {
    await Promise.all([
      deleteDraftMeta(ownerId, artifactSlug).catch(() => undefined),
      deleteDraftMedia(ownerId, artifactSlug).catch(() => undefined),
    ]);
  };

  const requestClose = useCallback(() => {
    if (saving || processing) return;
    if (isEdit) {
      if (dirty) setConfirm('discard-edit');
      else onClose();
      return;
    }
    if (meaningful) setConfirm('close-create');
    else onClose();
  }, [dirty, isEdit, meaningful, onClose, processing, saving]);

  const handleCloseCreate = async (choice: 'draft' | 'discard') => {
    setConfirm(null);
    if (choice === 'draft') {
      const saved = await persistDraftNow();
      if (saved) onClose();
      return;
    }
    await discardDraft();
    onClose();
  };

  const handleFiles = async (fileList: FileList | null, kind: 'image' | 'video') => {
    if (!fileList || fileList.length === 0 || processing) return;
    const files = Array.from(fileList);
    setNotice(null);
    setFieldError(null);
    setProcessing(kind);
    try {
      if (kind === 'image') {
        const remaining = MEDIA_LIMITS.maxImages - itemsRef.current.filter((item) => item.kind === 'image').length;
        if (remaining <= 0) {
          setNotice(`每条记忆最多保存 ${MEDIA_LIMITS.maxImages} 张图片。`);
          return;
        }
        const accepted = files.slice(0, remaining);
        if (files.length > remaining) {
          setNotice(`最多还能添加 ${remaining} 张图片，已保留前面的 ${remaining} 张。`);
        }
        const added: MemoryMedia[] = [];
        let firstError: string | null = null;
        for (const file of accepted) {
          try {
            added.push(await processImageFile(file));
          } catch (error) {
            firstError ??= error instanceof Error ? error.message : '有一张图片无法读取。';
          }
        }
        if (added.length) {
          commitItems([...itemsRef.current, ...added]);
        }
        if (firstError) setNotice(firstError);
      } else {
        if (itemsRef.current.some((item) => item.kind === 'video')) {
          setNotice('每条记忆暂时只能保存 1 段视频。请先删除现有视频，再重新选择。');
          return;
        }
        if (files.length > 1) setNotice('一次只能选择一段视频，已读取第一段。');
        const media = await processVideoFile(files[0]);
        commitItems([...itemsRef.current, media]);
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : '影像读取失败，请更换文件后重试。');
    } finally {
      setProcessing(null);
    }
  };

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>, kind: 'image' | 'video') => {
    const files = event.target.files;
    void handleFiles(files, kind);
    event.target.value = '';
  };

  const updateCaption = (id: string, caption: string) => {
    setItems((current) => {
      const next = current.map((item) => (item.id === id ? { ...item, caption } : item));
      itemsRef.current = next;
      return next;
    });
    setDirty(true);
  };

  const commitCaption = () => {
    if (!isEdit) void persistMediaDraft(itemsRef.current);
  };

  const removeItem = (id: string) => {
    commitItems(itemsRef.current.filter((item) => item.id !== id));
  };

  const moveItem = (id: string, direction: -1 | 1) => {
    const current = itemsRef.current;
    const index = current.findIndex((item) => item.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= current.length) return;
    const next = [...current];
    [next[index], next[target]] = [next[target], next[index]];
    commitItems(next);
  };

  const handleSaveDraft = async () => {
    setNotice(null);
    const saved = await persistDraftNow();
    if (saved) setNotice('草稿已保存。你可以稍后继续编辑。');
  };

  const handleSave = async () => {
    if (saving || processing || !initialized) return;
    const cleanTitle = fields.title.trim();
    if (!cleanTitle) {
      setFieldError('请先给这段记忆起一个名字。');
      titleRef.current?.focus();
      return;
    }
    if (!fields.body.trim() && itemsRef.current.length === 0) {
      setFieldError('请写下一段文字，或添加一张图片 / 一段视频。');
      bodyRef.current?.focus();
      return;
    }
    if (!fields.date) {
      setFieldError('请选择这段记忆的日期。');
      return;
    }
    setFieldError(null);
    setNotice(null);
    setSaving(true);
    try {
      const date = fields.date;
      const record = await saveMemory({
        id: isEdit && entry ? entry.id : undefined,
        ownerId,
        artifactSlug,
        cardId,
        title: cleanTitle,
        body: fields.body.trim(),
        date,
        time: fields.time || '00:00',
        place: fields.place,
        mood: fields.mood,
        media: itemsRef.current,
        letterId: isEdit && entry ? entry.letterId : undefined,
        createdAt: isEdit && entry ? entry.createdAt : undefined,
      });
      setDirty(false);
      setInitialized(false);
      onSaved(record);
    } catch (error) {
      if (isQuotaError(error)) {
        setNotice('浏览器可用空间不足。请删除一些较大的视频或记忆，或先导出备份后再试。');
      } else if (error instanceof Error) {
        setNotice(`保存失败：${error.message}`);
      } else {
        setNotice('保存失败。请稍后重试。');
      }
    } finally {
      setSaving(false);
    }
  };

  const bodyLength = countTextLength(fields.body);
  const closeConfirmTitle = isEdit ? '放弃未保存的修改？' : '这段记忆还没有保存';
  const closeConfirmMessage = isEdit
    ? '你对这段记忆的修改尚未保存，离开后这些修改将会丢失。'
    : '可以先保存为草稿，稍后继续写；也可以放弃这次编辑。';

  return (
    <>
      <Dialog
        open={open}
        onClose={requestClose}
        variant="sheet"
        label={copy.title}
        className="memory-composer"
      >
        <div className="composer" aria-busy={loading || saving || processing !== null}>
          <header className="composer__head">
            <p className="eyebrow eyebrow--plain composer__eyebrow">{copy.eyebrow}</p>
            <h2>{copy.title}</h2>
            <p className="composer__lead">{copy.lead}</p>
            <p className="composer__context">关于「{artifactName}」的记忆</p>
            {restoredDraft ? (
              <p className="composer__restored">已恢复上次未完成的草稿</p>
            ) : null}
          </header>

          {loading ? (
            <div className="composer__loading" role="status">
              <LoaderCircle className="spin" size={22} strokeWidth={1.4} />
              <span>正在打开编辑器…</span>
            </div>
          ) : (
            <>
              {notice ? (
                <div className="composer__notice" role="alert">
                  <AlertCircle size={16} strokeWidth={1.5} />
                  <span>{notice}</span>
                </div>
              ) : null}
              {processing ? (
                <div className="composer__processing" role="status">
                  <LoaderCircle className="spin" size={16} strokeWidth={1.4} />
                  <span>{processing === 'image' ? '正在整理图片…' : '正在读取视频并生成封面…'}</span>
                </div>
              ) : null}

              <div className="composer__body">
                {mode === 'image' || mode === 'video' ? (
                  <MediaSection
                    items={items}
                    imageCount={imageCount}
                    hasVideo={hasVideo}
                    processing={processing}
                    isEdit={isEdit}
                    hiddenInputs={
                      <>
                        <input ref={imageGalleryRef} type="file" accept="image/*" multiple hidden onChange={(event) => handleFileInput(event, 'image')} />
                        <input ref={imageCameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(event) => handleFileInput(event, 'image')} />
                        <input ref={videoGalleryRef} type="file" accept="video/*" hidden onChange={(event) => handleFileInput(event, 'video')} />
                        <input ref={videoCameraRef} type="file" accept="video/*" capture="environment" hidden onChange={(event) => handleFileInput(event, 'video')} />
                      </>
                    }
                    onPickImage={() => imageGalleryRef.current?.click()}
                    onCaptureImage={() => imageCameraRef.current?.click()}
                    onPickVideo={() => videoGalleryRef.current?.click()}
                    onCaptureVideo={() => videoCameraRef.current?.click()}
                    onPreviewImage={setPreviewImage}
                    onPreviewVideo={setPreviewVideo}
                    onRemove={removeItem}
                    onMove={moveItem}
                    onCaption={updateCaption}
                    onCaptionBlur={commitCaption}
                  />
                ) : null}

                <div className="composer__fields">
                  <div className="field">
                    <div className="field__label-row">
                      <label htmlFor={`${baseId}-title`}>记忆标题</label>
                      <span>{fields.title.length} / 60</span>
                    </div>
                    <input
                      ref={titleRef}
                      id={`${baseId}-title`}
                      className="field__input field__input--title"
                      type="text"
                      value={fields.title}
                      maxLength={60}
                      placeholder="给这段记忆起一个名字"
                      onChange={(event) => updateField('title', event.target.value)}
                      aria-invalid={Boolean(fieldError && !fields.title.trim())}
                    />
                  </div>

                  <div className="field">
                    <div className="field__label-row">
                      <label htmlFor={`${baseId}-body`}>正文</label>
                      <span>{bodyLength} / 2000</span>
                    </div>
                    <textarea
                      ref={bodyRef}
                      id={`${baseId}-body`}
                      className="field__textarea"
                      value={fields.body}
                      rows={7}
                      maxLength={2000}
                      placeholder="今天，有什么想对未来的自己说？"
                      onChange={(event) => updateField('body', event.target.value)}
                      aria-invalid={Boolean(fieldError)}
                      aria-describedby={fieldError ? `${baseId}-error` : undefined}
                    />
                  </div>

                  <div className="field-row">
                    <div className="field">
                      <label htmlFor={`${baseId}-date`}>日期</label>
                      <input
                        id={`${baseId}-date`}
                        className="field__input"
                        type="date"
                        value={fields.date}
                        max={today}
                        onChange={(event) => updateField('date', event.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor={`${baseId}-time`}>时间</label>
                      <input
                        id={`${baseId}-time`}
                        className="field__input"
                        type="time"
                        value={fields.time}
                        onChange={(event) => updateField('time', event.target.value)}
                      />
                    </div>
                    <div className="field field--grow">
                      <label htmlFor={`${baseId}-place`}>地点 <em>可选</em></label>
                      <input
                        id={`${baseId}-place`}
                        className="field__input"
                        type="text"
                        value={fields.place}
                        maxLength={48}
                        placeholder="写下一个地点"
                        onChange={(event) => updateField('place', event.target.value)}
                      />
                    </div>
                  </div>

                  <fieldset className="mood-field">
                    <legend>
                      心情 <em>可选</em>
                    </legend>
                    <div className="mood-options">
                      {MOODS.map((mood) => (
                        <button
                          type="button"
                          key={mood.label}
                          className={`mood-option${fields.mood === mood.label ? ' is-selected' : ''}`}
                          onClick={() => updateField('mood', fields.mood === mood.label ? '' : mood.label)}
                          aria-pressed={fields.mood === mood.label}
                        >
                          {mood.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {fieldError ? (
                    <p className="composer__field-error" id={`${baseId}-error`} role="alert">
                      {fieldError}
                    </p>
                  ) : null}
                </div>

                {mode === 'text' || mode === 'edit' ? (
                  <MediaSection
                    items={items}
                    imageCount={imageCount}
                    hasVideo={hasVideo}
                    processing={processing}
                    isEdit={isEdit}
                    hiddenInputs={
                      <>
                        <input ref={imageGalleryRef} type="file" accept="image/*" multiple hidden onChange={(event) => handleFileInput(event, 'image')} />
                        <input ref={imageCameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(event) => handleFileInput(event, 'image')} />
                        <input ref={videoGalleryRef} type="file" accept="video/*" hidden onChange={(event) => handleFileInput(event, 'video')} />
                        <input ref={videoCameraRef} type="file" accept="video/*" capture="environment" hidden onChange={(event) => handleFileInput(event, 'video')} />
                      </>
                    }
                    onPickImage={() => imageGalleryRef.current?.click()}
                    onCaptureImage={() => imageCameraRef.current?.click()}
                    onPickVideo={() => videoGalleryRef.current?.click()}
                    onCaptureVideo={() => videoCameraRef.current?.click()}
                    onPreviewImage={setPreviewImage}
                    onPreviewVideo={setPreviewVideo}
                    onRemove={removeItem}
                    onMove={moveItem}
                    onCaption={updateCaption}
                    onCaptionBlur={commitCaption}
                  />
                ) : null}
              </div>

              <footer className="composer__footer">
                <div className="composer__status">
                  {isEdit ? (
                    <span>修改只会在点击保存后生效。</span>
                  ) : draftError ? (
                    <span className="composer__status-error">草稿未能自动保存，请检查浏览器空间。</span>
                  ) : draftSavedAt ? (
                    <span>草稿已自动保存 · {formatClock(draftSavedAt)}</span>
                  ) : (
                    <span>输入后会在这台设备上自动保存草稿。</span>
                  )}
                </div>
                <div className="composer__actions">
                  <button type="button" className="composer__text-button" onClick={requestClose} disabled={saving || processing !== null}>
                    取消编辑
                  </button>
                  {!isEdit ? (
                    <button
                      type="button"
                      className="composer__text-button"
                      onClick={() => void handleSaveDraft()}
                      disabled={saving || processing !== null || !meaningful}
                    >
                      保存草稿
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="composer__save-button"
                    onClick={() => void handleSave()}
                    disabled={loading || saving || processing !== null || !initialized}
                  >
                    {saving ? <LoaderCircle size={16} className="spin" /> : null}
                    {isEdit ? '保存修改' : '保存记忆'}
                  </button>
                </div>
              </footer>
            </>
          )}
        </div>
      </Dialog>

      <ConfirmDialog
        open={confirm === 'close-create'}
        title={closeConfirmTitle}
        message={closeConfirmMessage}
        confirmLabel="保存草稿并离开"
        alternateLabel="不保存"
        cancelLabel="继续编辑"
        onConfirm={() => void handleCloseCreate('draft')}
        onAlternate={() => void handleCloseCreate('discard')}
        onCancel={() => setConfirm(null)}
      />

      <ConfirmDialog
        open={confirm === 'discard-edit'}
        title={closeConfirmTitle}
        message={closeConfirmMessage}
        confirmLabel="放弃修改"
        cancelLabel="继续编辑"
        tone="danger"
        onConfirm={() => {
          setConfirm(null);
          onClose();
        }}
        onCancel={() => setConfirm(null)}
      />

      <ImageViewer
        open={Boolean(previewImage)}
        src={previewImageUrl}
        alt={previewImage?.name}
        title={previewImage?.name}
        caption={previewImage?.caption}
        onClose={() => setPreviewImage(null)}
      />

      <Dialog
        open={Boolean(previewVideo)}
        onClose={() => setPreviewVideo(null)}
        variant="modal"
        label="视频预览"
        className="video-preview-dialog"
      >
        <div className="video-preview">
          <p className="eyebrow eyebrow--plain">VIDEO PREVIEW</p>
          <h2>{previewVideo?.name || '视频预览'}</h2>
          {previewVideoUrl ? (
            <video
              className="video-preview__video"
              src={previewVideoUrl}
              poster={previewPosterUrl || undefined}
              controls
              playsInline
              preload="metadata"
            />
          ) : null}
        </div>
      </Dialog>
    </>
  );
}

interface MediaSectionProps {
  items: MemoryMedia[];
  imageCount: number;
  hasVideo: boolean;
  processing: 'image' | 'video' | null;
  isEdit: boolean;
  hiddenInputs: ReactNode;
  onPickImage: () => void;
  onCaptureImage: () => void;
  onPickVideo: () => void;
  onCaptureVideo: () => void;
  onPreviewImage: (item: MemoryMedia) => void;
  onPreviewVideo: (item: MemoryMedia) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onCaption: (id: string, caption: string) => void;
  onCaptionBlur: () => void;
}

function MediaSection({
  items,
  imageCount,
  hasVideo,
  processing,
  isEdit,
  hiddenInputs,
  onPickImage,
  onCaptureImage,
  onPickVideo,
  onCaptureVideo,
  onPreviewImage,
  onPreviewVideo,
  onRemove,
  onMove,
  onCaption,
  onCaptionBlur,
}: MediaSectionProps) {
  return (
    <section className="composer-media" aria-label="图片与视频">
      {hiddenInputs}
      <div className="composer-media__head">
        <div>
          <p className="composer-media__label">影像</p>
          <p className="composer-media__hint">图片最多 9 张 · 视频最多 1 段 · 均保存在本机</p>
        </div>
      </div>

      <div className="composer-media__actions">
        <button type="button" className="media-pick" onClick={onPickImage} disabled={processing !== null || imageCount >= MEDIA_LIMITS.maxImages}>
          <ImagePlus size={17} strokeWidth={1.4} />
          选择图片
        </button>
        <button type="button" className="media-pick" onClick={onCaptureImage} disabled={processing !== null || imageCount >= MEDIA_LIMITS.maxImages}>
          <Camera size={17} strokeWidth={1.4} />
          拍摄照片
        </button>
        <button type="button" className="media-pick" onClick={onPickVideo} disabled={processing !== null || hasVideo}>
          <Video size={17} strokeWidth={1.4} />
          选择视频
        </button>
        <button type="button" className="media-pick" onClick={onCaptureVideo} disabled={processing !== null || hasVideo}>
          <Camera size={17} strokeWidth={1.4} />
          拍摄视频
        </button>
      </div>

      <p className="composer-media__limits">
        单张图片不超过 20 MB；视频建议 MP4（H.264），单个不超过 80 MB、3 分钟。当前版本的全部影像仅保存在本设备浏览器中。
      </p>

      {items.length === 0 ? (
        <div className="composer-media__empty">
          <Film size={22} strokeWidth={1.2} />
          <p>{isEdit ? '这段记忆还没有影像。' : '还没有添加影像。文字也可以成为一段完整的记忆。'}</p>
        </div>
      ) : (
        <div className={`media-grid${items.length === 1 ? ' media-grid--single' : ''}`}>
          {items.map((item, index) => (
            <MediaTile
              key={item.id}
              item={item}
              index={index}
              total={items.length}
              disabled={processing !== null}
              onPreview={item.kind === 'image' ? onPreviewImage : onPreviewVideo}
              onRemove={() => onRemove(item.id)}
              onMove={(direction) => onMove(item.id, direction)}
              onCaption={(value) => onCaption(item.id, value)}
              onCaptionBlur={onCaptionBlur}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function MediaTile({
  item,
  index,
  total,
  disabled,
  onPreview,
  onRemove,
  onMove,
  onCaption,
  onCaptionBlur,
}: {
  item: MemoryMedia;
  index: number;
  total: number;
  disabled: boolean;
  onPreview: (item: MemoryMedia) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
  onCaption: (value: string) => void;
  onCaptionBlur: () => void;
}) {
  const cover = useObjectUrl(item.kind === 'image' ? item.thumb ?? item.blob : item.poster ?? item.thumb ?? null);
  const isVideo = item.kind === 'video';

  return (
    <article className={`media-tile${isVideo ? ' media-tile--video' : ''}`}>
      <div className="media-tile__preview">
        {cover ? (
          <img src={cover} alt={item.kind === 'video' ? `${item.name} 视频封面` : item.name} loading="lazy" decoding="async" />
        ) : (
          <span className="media-tile__no-cover">
            <Film size={22} strokeWidth={1.2} />
          </span>
        )}
        <button
          type="button"
          className="media-tile__preview-button"
          onClick={() => onPreview(item)}
          aria-label={isVideo ? `预览视频 ${item.name}` : `查看图片 ${item.name}`}
          disabled={disabled}
        >
          {isVideo ? <Play size={18} strokeWidth={1.4} fill="currentColor" /> : <span>查看</span>}
        </button>
        <span className="media-tile__badge">{isVideo ? '视频' : `图片 ${index + 1}`}</span>
      </div>

      <div className="media-tile__meta">
        <span>{formatBytes(item.blob.size)}</span>
        {isVideo && item.duration ? <span>{formatDuration(item.duration)}</span> : null}
        <span className="media-tile__name">{item.name}</span>
      </div>

      <label className="media-tile__caption">
        <span className="sr-only">{isVideo ? '视频说明' : '图片说明'}</span>
        <input
          type="text"
          value={item.caption ?? ''}
          maxLength={120}
          placeholder={isVideo ? '为这段视频写一句说明（可选）' : '为这张图片写一句说明（可选）'}
          onChange={(event) => onCaption(event.target.value)}
          onBlur={onCaptionBlur}
          disabled={disabled}
        />
      </label>

      <div className="media-tile__controls">
        <button
          type="button"
          onClick={() => onMove(-1)}
          disabled={disabled || index === 0}
          aria-label={`将${isVideo ? '视频' : '图片'}前移`}
        >
          <ChevronLeft size={17} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={disabled || index === total - 1}
          aria-label={`将${isVideo ? '视频' : '图片'}后移`}
        >
          <ChevronRight size={17} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          className="media-tile__remove"
          onClick={onRemove}
          disabled={disabled}
          aria-label={`删除${isVideo ? '视频' : '图片'}`}
        >
          <Trash2 size={16} strokeWidth={1.5} />
        </button>
      </div>
    </article>
  );
}
