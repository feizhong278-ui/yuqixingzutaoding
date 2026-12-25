import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  BackupFile,
  LetterRecord,
  MemoryDraftMedia,
  MemoryDraftMeta,
  MemoryEntry,
  MemoryItemMeta,
  MemoryMedia,
  MemoryRecord,
} from '../types';
import { uid } from '../utils/ids';
import { toSortTimestamp } from '../utils/date';

interface LiangzhuDB extends DBSchema {
  memories: {
    key: string;
    value: MemoryRecord;
    indexes: { byOwner: string; byOwnerArtifact: [string, string] };
  };
  media: {
    key: string;
    value: {
      id: string;
      ownerId: string;
      memoryId: string;
      blob: Blob;
      thumb?: Blob;
      poster?: Blob;
      kind: 'image' | 'video';
      mime: string;
      createdAt: number;
    };
    indexes: { byOwner: string; byMemory: string };
  };
  letters: {
    key: string;
    value: LetterRecord;
    indexes: { byOwner: string; byMemory: string };
  };
  drafts: {
    key: string;
    value: MemoryDraftMeta;
  };
  draftMedia: {
    key: string;
    value: MemoryDraftMedia;
  };
}

const DB_NAME = 'liangzhu-lingyun';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<LiangzhuDB>> | null = null;

function getDB(): Promise<IDBPDatabase<LiangzhuDB>> {
  if (!dbPromise) {
    if (typeof indexedDB === 'undefined') {
      dbPromise = Promise.reject(new Error('当前浏览器不支持本地记忆存储（IndexedDB）。'));
    } else {
      dbPromise = openDB<LiangzhuDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
          const memories = db.createObjectStore('memories', { keyPath: 'id' });
          memories.createIndex('byOwner', 'ownerId');
          memories.createIndex('byOwnerArtifact', ['ownerId', 'artifactSlug']);

          const media = db.createObjectStore('media', { keyPath: 'id' });
          media.createIndex('byOwner', 'ownerId');
          media.createIndex('byMemory', 'memoryId');

          const letters = db.createObjectStore('letters', { keyPath: 'id' });
          letters.createIndex('byOwner', 'ownerId');
          letters.createIndex('byMemory', 'memoryId');

          db.createObjectStore('drafts', { keyPath: 'id' });
          db.createObjectStore('draftMedia', { keyPath: 'id' });
        },
        blocked() {
          // Another tab holds an older version; this will resolve once it closes.
        },
      });
    }
  }
  return dbPromise;
}

export function draftKey(ownerId: string, artifactSlug: string): string {
  return `${ownerId}:${artifactSlug}`;
}

export function isStorageUnavailable(error: unknown): boolean {
  return error instanceof Error && /IndexedDB|not supported|存储/.test(error.message);
}

/** Convert a readable memory record + its media into the in-memory view used by the UI. */
function toEntry(
  record: MemoryRecord,
  mediaRecords: Array<{
    id: string;
    blob: Blob;
    thumb?: Blob;
    poster?: Blob;
    kind: 'image' | 'video';
    mime: string;
  }>,
  letter?: LetterRecord,
): MemoryEntry {
  const mediaMap = new Map(mediaRecords.map((item) => [item.id, item]));
  const media = record.items
    .map((meta): MemoryMedia | null => {
      const source = mediaMap.get(meta.id);
      if (!source) return null;
      return { ...meta, blob: source.blob, thumb: source.thumb, poster: source.poster };
    })
    .filter((item): item is MemoryMedia => Boolean(item));
  const { items: _items, ...rest } = record;
  return { ...rest, media, letter };
}

export async function listMemoryEntries(ownerId: string, artifactSlug: string): Promise<MemoryEntry[]> {
  const db = await getDB();
  const tx = db.transaction(['memories', 'media', 'letters'], 'readonly');
  const records = await tx.objectStore('memories').index('byOwnerArtifact').getAll([ownerId, artifactSlug]);
  const entries = await Promise.all(
    records.map(async (record) => {
      const mediaRecords = await tx.objectStore('media').index('byMemory').getAll(record.id);
      const letters = await tx.objectStore('letters').index('byMemory').getAll(record.id);
      const letter = letters.find((item) => item.id === record.letterId) ?? letters.sort((a, b) => b.updatedAt - a.updatedAt)[0];
      return toEntry(record, mediaRecords, letter);
    }),
  );
  await tx.done;
  return entries.sort(
    (a, b) =>
      toSortTimestamp(b.date, b.time, b.createdAt) - toSortTimestamp(a.date, a.time, a.createdAt) ||
      b.createdAt - a.createdAt,
  );
}

export interface SaveMemoryInput {
  id?: string;
  ownerId: string;
  artifactSlug: string;
  cardId?: string;
  title: string;
  body: string;
  date: string;
  time: string;
  place?: string;
  mood?: string;
  media: MemoryMedia[];
  letterId?: string;
  createdAt?: number;
}

export async function saveMemory(input: SaveMemoryInput): Promise<MemoryRecord> {
  const db = await getDB();
  const now = Date.now();
  const id = input.id ?? uid('mem');
  const tx = db.transaction(['memories', 'media', 'drafts', 'draftMedia'], 'readwrite');
  const mediaStore = tx.objectStore('media');
  const memoryStore = tx.objectStore('memories');

  const existing = await memoryStore.get(id);
  const previousMedia = await mediaStore.index('byMemory').getAll(id);
  const nextIds = new Set(input.media.map((item) => item.id));
  for (const old of previousMedia) {
    if (!nextIds.has(old.id)) await mediaStore.delete(old.id);
  }

  const items: MemoryItemMeta[] = [];
  for (const item of input.media) {
    const meta: MemoryItemMeta = {
      id: item.id,
      kind: item.kind,
      name: item.name,
      mime: item.mime,
      width: item.width,
      height: item.height,
      duration: item.duration,
      caption: item.caption?.trim() || undefined,
    };
    items.push(meta);
    await mediaStore.put({
      id: item.id,
      ownerId: input.ownerId,
      memoryId: id,
      blob: item.blob,
      thumb: item.thumb,
      poster: item.poster,
      kind: item.kind,
      mime: item.mime,
      createdAt: now,
    });
  }

  const record: MemoryRecord = {
    id,
    ownerId: input.ownerId,
    artifactSlug: input.artifactSlug,
    cardId: input.cardId,
    title: input.title.trim(),
    body: input.body.trim(),
    date: input.date,
    time: input.time,
    place: input.place?.trim() || undefined,
    mood: input.mood?.trim() || undefined,
    createdAt: existing?.createdAt ?? input.createdAt ?? now,
    updatedAt: now,
    items,
    letterId: input.letterId ?? existing?.letterId,
  };
  await memoryStore.put(record);
  if (!existing) {
    await tx.objectStore('drafts').delete(draftKey(input.ownerId, input.artifactSlug));
    await tx.objectStore('draftMedia').delete(draftKey(input.ownerId, input.artifactSlug));
  }
  await tx.done;
  return record;
}

export async function deleteMemory(ownerId: string, memoryId: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['memories', 'media', 'letters'], 'readwrite');
  const memory = await tx.objectStore('memories').get(memoryId);
  if (memory && memory.ownerId === ownerId) {
    const media = await tx.objectStore('media').index('byMemory').getAll(memoryId);
    for (const item of media) await tx.objectStore('media').delete(item.id);
    const letters = await tx.objectStore('letters').index('byMemory').getAll(memoryId);
    for (const letter of letters) await tx.objectStore('letters').delete(letter.id);
    await tx.objectStore('memories').delete(memoryId);
  }
  await tx.done;
}

export async function saveLetter(letter: LetterRecord): Promise<LetterRecord> {
  const db = await getDB();
  const tx = db.transaction(['letters', 'memories'], 'readwrite');
  await tx.objectStore('letters').put(letter);
  const memory = await tx.objectStore('memories').get(letter.memoryId);
  if (memory && memory.ownerId === letter.ownerId) {
    await tx.objectStore('memories').put({ ...memory, letterId: letter.id, updatedAt: Date.now() });
  }
  await tx.done;
  return letter;
}

export async function loadDraftMeta(ownerId: string, artifactSlug: string): Promise<MemoryDraftMeta | null> {
  const db = await getDB();
  return (await db.get('drafts', draftKey(ownerId, artifactSlug))) ?? null;
}

export async function saveDraftMeta(meta: MemoryDraftMeta): Promise<void> {
  const db = await getDB();
  await db.put('drafts', meta);
}

export async function deleteDraftMeta(ownerId: string, artifactSlug: string): Promise<void> {
  const db = await getDB();
  await db.delete('drafts', draftKey(ownerId, artifactSlug));
}

export async function loadDraftMedia(ownerId: string, artifactSlug: string): Promise<MemoryDraftMedia | null> {
  const db = await getDB();
  return (await db.get('draftMedia', draftKey(ownerId, artifactSlug))) ?? null;
}

export async function saveDraftMedia(media: MemoryDraftMedia): Promise<void> {
  const db = await getDB();
  await db.put('draftMedia', media);
}

export async function deleteDraftMedia(ownerId: string, artifactSlug: string): Promise<void> {
  const db = await getDB();
  await db.delete('draftMedia', draftKey(ownerId, artifactSlug));
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('读取媒体文件失败'));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, base64] = dataUrl.split(',');
  if (!meta || !base64) throw new Error('备份中的媒体数据格式无效');
  const mime = /data:([^;]+);/.exec(meta)?.[1] ?? 'application/octet-stream';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export async function exportBackup(ownerId: string): Promise<BackupFile> {
  const db = await getDB();
  const tx = db.transaction(['memories', 'media', 'letters'], 'readonly');
  const memories = await tx.objectStore('memories').index('byOwner').getAll(ownerId);
  const media = await tx.objectStore('media').index('byOwner').getAll(ownerId);
  const letters = await tx.objectStore('letters').index('byOwner').getAll(ownerId);
  await tx.done;

  const mediaByMemory = new Map<string, typeof media>();
  for (const item of media) {
    const list = mediaByMemory.get(item.memoryId) ?? [];
    list.push(item);
    mediaByMemory.set(item.memoryId, list);
  }

  return {
    format: 'liangzhu-lingyun-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    ownerId,
    memories: await Promise.all(
      memories.map(async (memory) => ({
        ...memory,
        media: await Promise.all(
          (mediaByMemory.get(memory.id) ?? []).map(async (file) => ({
            id: file.id,
            kind: file.kind,
            name: '',
            mime: file.mime,
            width: 0,
            height: 0,
            data: await blobToDataUrl(file.blob),
            thumbData: file.thumb ? await blobToDataUrl(file.thumb) : undefined,
            posterData: file.poster ? await blobToDataUrl(file.poster) : undefined,
          })),
        ),
      })),
    ),
    letters,
  };
}

export async function importBackup(backup: BackupFile, ownerId: string): Promise<{ memories: number; media: number }> {
  if (backup.format !== 'liangzhu-lingyun-backup' || backup.version !== 1) {
    throw new Error('这不是有效的良渚灵韵备份文件。');
  }
  if (!Array.isArray(backup.memories)) throw new Error('备份文件缺少记忆数据。');
  const db = await getDB();
  const prepared = await Promise.all(
    backup.memories.map(async (memory) => {
      const { media, ...record } = memory;
      const preparedMedia = await Promise.all(
        (media ?? []).map(async (item) => ({
          id: item.id,
          ownerId,
          memoryId: record.id,
          blob: dataUrlToBlob(item.data),
          thumb: item.thumbData ? dataUrlToBlob(item.thumbData) : undefined,
          poster: item.posterData ? dataUrlToBlob(item.posterData) : undefined,
          kind: item.kind,
          mime: item.mime,
          createdAt: Date.now(),
        })),
      );
      return {
        record: { ...record, ownerId } as MemoryRecord,
        media: preparedMedia,
      };
    }),
  );

  const tx = db.transaction(['memories', 'media', 'letters'], 'readwrite');
  for (const item of prepared) {
    await tx.objectStore('memories').put(item.record);
    for (const file of item.media) await tx.objectStore('media').put(file);
  }
  for (const letter of backup.letters ?? []) {
    await tx.objectStore('letters').put({ ...letter, ownerId });
  }
  await tx.done;
  return {
    memories: prepared.length,
    media: prepared.reduce((total, item) => total + item.media.length, 0),
  };
}

export async function clearOwnerData(ownerId: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['memories', 'media', 'letters', 'drafts', 'draftMedia'], 'readwrite');
  const memories = await tx.objectStore('memories').index('byOwner').getAll(ownerId);
  for (const memory of memories) {
    await tx.objectStore('memories').delete(memory.id);
    const media = await tx.objectStore('media').index('byMemory').getAll(memory.id);
    for (const item of media) await tx.objectStore('media').delete(item.id);
  }
  const orphanMedia = await tx.objectStore('media').index('byOwner').getAll(ownerId);
  for (const item of orphanMedia) await tx.objectStore('media').delete(item.id);
  const letters = await tx.objectStore('letters').index('byOwner').getAll(ownerId);
  for (const letter of letters) await tx.objectStore('letters').delete(letter.id);
  const drafts = await tx.objectStore('drafts').getAll();
  for (const draft of drafts) {
    if (draft.ownerId === ownerId) await tx.objectStore('drafts').delete(draft.id);
  }
  const draftMedia = await tx.objectStore('draftMedia').getAllKeys();
  for (const key of draftMedia) {
    if (typeof key === 'string' && key.startsWith(`${ownerId}:`)) {
      await tx.objectStore('draftMedia').delete(key);
    }
  }
  await tx.done;
}
