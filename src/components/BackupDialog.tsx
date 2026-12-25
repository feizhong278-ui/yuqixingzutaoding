import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Download, HardDrive, LoaderCircle, Trash2, Upload } from 'lucide-react';
import type { BackupFile } from '../types';
import { clearOwnerData, exportBackup, importBackup } from '../services/db';
import { getStorageEstimate, isQuotaError } from '../services/media';
import { shortOwnerCode } from '../services/identity';
import { downloadBlob, readFileAsText, safeFilenamePart } from '../utils/files';
import { formatBytes } from '../services/media';
import { Dialog } from './Dialog';
import { ConfirmDialog } from './ConfirmDialog';

interface BackupDialogProps {
  open: boolean;
  onClose: () => void;
  ownerId: string;
  memoryCount: number;
  onImported: () => void;
  onCleared: () => void;
}

type Notice = { tone: 'success' | 'error' | 'info'; message: string } | null;

export function BackupDialog({ open, onClose, ownerId, memoryCount, onImported, onCleared }: BackupDialogProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState<'export' | 'import' | 'clear' | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupFile | null>(null);
  const [pendingName, setPendingName] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [storage, setStorage] = useState<{ usage: number; quota: number; ratio: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    setNotice(null);
    setPendingBackup(null);
    setPendingName('');
    setConfirmClear(false);
    void getStorageEstimate().then(setStorage);
  }, [open]);

  const ownerCode = useMemo(() => shortOwnerCode(ownerId), [ownerId]);

  const handleExport = async () => {
    setNotice(null);
    setProcessing('export');
    try {
      const backup = await exportBackup(ownerId);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const stamp = new Date().toISOString().slice(0, 10).replaceAll('-', '');
      downloadBlob(blob, `liangzhu-lingyun-backup-${stamp}-${safeFilenamePart(ownerCode, 'device')}.json`);
      setNotice({
        tone: 'success',
        message: `已导出 ${backup.memories.length} 段记忆的完整备份。文件可能较大，请妥善保存。`,
      });
    } catch (error) {
      setNotice({
        tone: 'error',
        message:
          isQuotaError(error) || (error instanceof Error && /quota/i.test(error.message))
            ? '备份文件过于庞大，浏览器无法完成导出。请先清理部分视频后再试。'
            : '导出备份失败。请稍后重试。',
      });
    } finally {
      setProcessing(null);
    }
  };

  const handleChooseImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setNotice(null);
    try {
      const text = await readFileAsText(file);
      const parsed = JSON.parse(text) as BackupFile;
      if (parsed?.format !== 'liangzhu-lingyun-backup' || parsed.version !== 1 || !Array.isArray(parsed.memories)) {
        throw new Error('invalid');
      }
      setPendingBackup(parsed);
      setPendingName(file.name);
    } catch {
      setPendingBackup(null);
      setPendingName('');
      setNotice({ tone: 'error', message: '无法读取这个文件。请选择由良渚灵韵导出的备份 JSON。' });
    }
  };

  const handleConfirmImport = async () => {
    if (!pendingBackup) return;
    setProcessing('import');
    setNotice(null);
    try {
      const result = await importBackup(pendingBackup, ownerId);
      setPendingBackup(null);
      setPendingName('');
      setNotice({
        tone: 'success',
        message: `已合并导入 ${result.memories} 段记忆、${result.media} 份影像。相同 ID 的记忆已更新。`,
      });
      onImported();
      void getStorageEstimate().then(setStorage);
    } catch (error) {
      setNotice({
        tone: 'error',
        message:
          isQuotaError(error) || (error instanceof Error && /quota/i.test(error.message))
            ? '本地空间不足，导入未能完成。请先删除部分视频后再试。'
            : error instanceof Error
              ? `导入失败：${error.message}`
              : '导入失败，请检查备份文件后重试。',
      });
    } finally {
      setProcessing(null);
    }
  };

  const handleClear = async () => {
    setConfirmClear(false);
    setProcessing('clear');
    setNotice(null);
    try {
      await clearOwnerData(ownerId);
      setNotice({ tone: 'success', message: '已清除本机上的全部记忆、草稿与信笺。' });
      onCleared();
      void getStorageEstimate().then(setStorage);
    } catch {
      setNotice({ tone: 'error', message: '清除本机数据失败，请稍后重试。' });
    } finally {
      setProcessing(null);
    }
  };

  const ratio = storage?.ratio ? Math.min(1, Math.max(0.02, storage.ratio)) : 0;

  return (
    <>
      <Dialog open={open} onClose={onClose} variant="sheet" label="记忆管理" className="backup-dialog">
        <div className="backup">
          <header className="backup__head">
            <p className="eyebrow eyebrow--plain">LOCAL MEMORY</p>
            <h2>记忆管理</h2>
            <p>
              当前共有 <strong>{memoryCount}</strong> 段记忆保存在本设备。你可以导出完整备份，或把另一台设备上的备份合并进来。
            </p>
          </header>

          <section className="backup__section">
            <div className="backup__section-head">
              <span className="backup__icon" aria-hidden="true">
                <HardDrive size={18} strokeWidth={1.3} />
              </span>
              <div>
                <h3>本机存储</h3>
                <p>本机档案代号 · {ownerCode}</p>
              </div>
            </div>
            {storage ? (
              <div className="backup__storage">
                <div className="backup__bar" aria-hidden="true">
                  <span style={{ width: `${ratio * 100}%` }} />
                </div>
                <p>
                  已使用约 {formatBytes(storage.usage)}，浏览器可用配额约 {formatBytes(storage.quota)}。
                </p>
              </div>
            ) : (
              <p className="backup__muted">浏览器未提供存储用量信息。</p>
            )}
            <p className="backup__local-note">
              记忆保存在当前设备的浏览器中。清除浏览器数据、卸载浏览器或更换设备可能导致记录丢失；当前版本不提供跨设备同步。
            </p>
          </section>

          <section className="backup__section">
            <div className="backup__section-head">
              <span className="backup__icon" aria-hidden="true">
                <Download size={18} strokeWidth={1.3} />
              </span>
              <div>
                <h3>完整备份</h3>
                <p>包含文字、图片、视频与信笺，格式为 JSON。</p>
              </div>
            </div>
            <div className="backup__buttons">
              <button type="button" className="btn btn--solid-dark btn--sm" onClick={() => void handleExport()} disabled={processing !== null || memoryCount === 0}>
                {processing === 'export' ? <LoaderCircle size={15} className="spin" /> : <Download size={15} strokeWidth={1.5} />}
                导出完整备份
              </button>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => fileRef.current?.click()}
                disabled={processing !== null}
              >
                <Upload size={15} strokeWidth={1.5} /> 选择备份文件
              </button>
              <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(event) => void handleChooseImport(event)} />
            </div>
            <p className="backup__muted">视频会使备份文件变得较大。导入采用“相同 ID 覆盖、其余合并”的方式，不会删除现有记忆。</p>

            {pendingBackup ? (
              <div className="backup__pending" role="status">
                <p>
                  将导入 <strong>{pendingBackup.memories.length}</strong> 段记忆
                  {pendingName ? `（${pendingName}）` : ''}。确认合并到当前本机档案？
                </p>
                <div className="backup__pending-actions">
                  <button type="button" className="btn btn--sm" onClick={() => setPendingBackup(null)} disabled={processing !== null}>
                    取消
                  </button>
                  <button type="button" className="btn btn--solid-dark btn--sm" onClick={() => void handleConfirmImport()} disabled={processing !== null}>
                    {processing === 'import' ? <LoaderCircle size={15} className="spin" /> : null}
                    确认导入
                  </button>
                </div>
              </div>
            ) : null}
          </section>

          <section className="backup__section backup__section--danger">
            <div className="backup__section-head">
              <span className="backup__icon" aria-hidden="true">
                <Trash2 size={18} strokeWidth={1.3} />
              </span>
              <div>
                <h3>清空本机记忆</h3>
                <p>删除本机上的记忆、草稿与已保存的信笺，无法撤销。</p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn--sm btn--danger"
              onClick={() => setConfirmClear(true)}
              disabled={processing !== null || memoryCount === 0}
            >
              <Trash2 size={15} strokeWidth={1.5} /> 清空本机数据
            </button>
          </section>

          {notice ? (
            <p className={`backup__notice backup__notice--${notice.tone}`} role={notice.tone === 'error' ? 'alert' : 'status'}>
              {notice.message}
            </p>
          ) : null}

          <footer className="backup__foot">
            <p>所有内容仅在本机生成与保存；只有你在编辑器里明确操作时，才会写入或导出文件。</p>
            <button type="button" className="btn btn--sm" onClick={onClose} disabled={processing !== null}>
              完成
            </button>
          </footer>
        </div>
      </Dialog>

      <ConfirmDialog
        open={confirmClear}
        title="清空本机上的全部记忆？"
        message="这会删除当前设备上的所有记忆、图片、视频、草稿和信笺，且无法恢复。建议先导出完整备份。"
        confirmLabel="确认清空"
        cancelLabel="取消"
        tone="danger"
        onConfirm={() => void handleClear()}
        onCancel={() => setConfirmClear(false)}
      />
    </>
  );
}
