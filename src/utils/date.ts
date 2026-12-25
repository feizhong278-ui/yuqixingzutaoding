const CHINESE_DIGITS = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

function chineseYear(year: number): string {
  return String(year)
    .split('')
    .map((digit) => CHINESE_DIGITS[Number(digit)] ?? digit)
    .join('');
}

function chineseDayOrMonth(value: number): string {
  if (value <= 10) return value === 10 ? '十' : CHINESE_DIGITS[value];
  if (value < 20) return `十${CHINESE_DIGITS[value - 10]}`;
  const tens = Math.floor(value / 10);
  const ones = value % 10;
  return `${CHINESE_DIGITS[tens]}十${ones ? CHINESE_DIGITS[ones] : ''}`;
}

/** "2026-12-24" → "二〇二六年 · 十二月二十四日" */
export function formatChineseDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return date;
  return `${chineseYear(year)}年 · ${chineseDayOrMonth(month)}月${chineseDayOrMonth(day)}日`;
}

export function formatDateDot(date: string): string {
  const [year, month, day] = date.split('-');
  if (!year || !month || !day) return date;
  return `${year}.${month}.${day}`;
}

export function formatDateShort(date: string): { year: string; monthDay: string; month: string; day: string } {
  const [year = '', month = '', day = ''] = date.split('-');
  return { year, monthDay: `${month}.${day}`, month: `${Number(month)}月`, day };
}

export function formatDateReadable(date: string, time?: string): string {
  const [year, month, day] = date.split('-');
  if (!year || !month || !day) return date;
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日${time ? ` · ${time}` : ''}`;
}

export function nowParts(): { date: string; time: string } {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
  };
}

export function toSortTimestamp(date: string, time: string, fallback = 0): number {
  const [year, month, day] = date.split('-').map(Number);
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  if (!year || !month || !day) return fallback;
  return new Date(year, month - 1, day, hour || 0, minute || 0).getTime();
}

export function formatClock(timestamp: number): string {
  const d = new Date(timestamp);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function relativeDay(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return date;
  const target = new Date(year, month - 1, day);
  const now = new Date();
  const diff = Math.round((now.getTime() - target.getTime()) / 86400000);
  if (diff === 0) return '今天';
  if (diff === 1) return '昨天';
  if (diff > 1 && diff < 7) return `${diff} 天前`;
  return formatDateDot(date);
}

export function countTextLength(text: string): number {
  return text.replace(/\s/g, '').length;
}
