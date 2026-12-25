export type MediaKind = 'image' | 'video';

export interface MemoryItemMeta {
  id: string;
  kind: MediaKind;
  name: string;
  mime: string;
  width: number;
  height: number;
  duration?: number;
  caption?: string;
}

/** A media item that still has its blob attached (composer / draft / in-memory view). */
export interface MemoryMedia extends MemoryItemMeta {
  blob: Blob;
  thumb?: Blob;
  poster?: Blob;
}

export interface MemoryRecord {
  id: string;
  ownerId: string;
  artifactSlug: string;
  cardId?: string;
  title: string;
  body: string;
  date: string; // YYYY-MM-DD local
  time: string; // HH:mm local
  place?: string;
  mood?: string;
  createdAt: number;
  updatedAt: number;
  items: MemoryItemMeta[];
  letterId?: string;
}

export interface MemoryEntry extends Omit<MemoryRecord, 'items'> {
  media: MemoryMedia[];
  letter?: LetterRecord;
}

export interface MemoryDraftMeta {
  id: string;
  ownerId: string;
  artifactSlug: string;
  title: string;
  body: string;
  date: string;
  time: string;
  place?: string;
  mood?: string;
  updatedAt: number;
}

export interface MemoryDraftMedia {
  id: string;
  items: MemoryMedia[];
  updatedAt: number;
}

export type LetterType = 'future-self' | 'past-self' | 'important-other' | 'cherish-now';
export type LetterStyle = 'gentle' | 'natural' | 'poetic' | 'documentary';
export type GenerationMode = 'demo' | 'remote';

export interface LetterRecord {
  id: string;
  memoryId: string;
  ownerId: string;
  artifactSlug: string;
  type: LetterType;
  style: LetterStyle;
  content: string;
  createdAt: number;
  updatedAt: number;
  generationMode: GenerationMode;
  model?: string;
  edited: boolean;
}

export interface MemoryFormValues {
  title: string;
  body: string;
  date: string;
  time: string;
  place: string;
  mood: string;
}

export interface BackupFile {
  format: 'liangzhu-lingyun-backup';
  version: 1;
  exportedAt: string;
  ownerId: string;
  memories: Array<MemoryRecord & { media: Array<MemoryItemMeta & { data: string; thumbData?: string; posterData?: string }> }>;
  letters: LetterRecord[];
}
