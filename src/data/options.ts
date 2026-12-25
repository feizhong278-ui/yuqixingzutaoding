import type { LetterStyle, LetterType } from '../types';

export interface MoodOption {
  label: string;
}

export const MOODS: MoodOption[] = [
  { label: '平静' },
  { label: '欢喜' },
  { label: '思念' },
  { label: '闲适' },
  { label: '微澜' },
];

export const LETTER_TYPES: Array<{ id: LetterType; label: string; hint: string }> = [
  { id: 'future-self', label: '写给未来的自己', hint: '把今天交给时间' },
  { id: 'past-self', label: '写给过去的自己', hint: '与曾经的自己说话' },
  { id: 'important-other', label: '写给重要的人', hint: '把心意留在纸上' },
  { id: 'cherish-now', label: '珍藏此刻', hint: '让这一刻有处安放' },
];

export const LETTER_STYLES: Array<{ id: LetterStyle; label: string; hint: string }> = [
  { id: 'gentle', label: '温柔治愈', hint: '轻声慢语，留一点暖意' },
  { id: 'natural', label: '真实自然', hint: '像平常说话一样' },
  { id: 'poetic', label: '诗意含蓄', hint: '让意象轻轻落下来' },
  { id: 'documentary', label: '简洁纪实', hint: '记下时间与事实' },
];

export const LETTER_TYPE_LABEL: Record<LetterType, string> = {
  'future-self': '写给未来的自己',
  'past-self': '写给过去的自己',
  'important-other': '写给重要的人',
  'cherish-now': '珍藏此刻',
};

export const LETTER_STYLE_LABEL: Record<LetterStyle, string> = {
  gentle: '温柔治愈',
  natural: '真实自然',
  poetic: '诗意含蓄',
  documentary: '简洁纪实',
};

export const GENERATION_MODE_LABEL = {
  demo: '演示模式',
  remote: 'AI 辅助',
} as const;
