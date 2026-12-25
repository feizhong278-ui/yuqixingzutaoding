import type { LetterStyle, LetterType } from '../types';
import type { GenerationMode } from '../types';
import { countTextLength, formatChineseDate } from '../utils/date';

export interface LetterPromptMemory {
  title: string;
  body: string;
  date: string;
  time: string;
  place?: string;
  mood?: string;
}

export interface LetterGenerationInput {
  memory: LetterPromptMemory;
  artifactName: string;
}

export interface LetterGenerationResult {
  content: string;
  mode: GenerationMode;
  model?: string;
}

export function getAiMode(): GenerationMode {
  return import.meta.env.VITE_AI_MODE === 'remote' ? 'remote' : 'demo';
}

export function getAiEndpoint(): string {
  return import.meta.env.VITE_AI_ENDPOINT || '/api/letter';
}

function normalizeLine(text: string): string {
  return text.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
}

function flatten(text: string): string {
  return normalizeLine(text).replace(/\s+/g, ' ');
}

function truncateAtBoundary(text: string, max: number): string {
  const flat = flatten(text);
  if (countTextLength(flat) <= max) return flat;
  const candidate = flat.slice(0, max);
  const lastStrong = Math.max(
    candidate.lastIndexOf('。'),
    candidate.lastIndexOf('！'),
    candidate.lastIndexOf('？'),
    candidate.lastIndexOf('；'),
  );
  if (lastStrong >= Math.floor(max * 0.55)) {
    return `${candidate.slice(0, lastStrong + 1)}……`;
  }
  const lastSoft = Math.max(candidate.lastIndexOf('，'), candidate.lastIndexOf('、'), candidate.lastIndexOf(','));
  if (lastSoft >= Math.floor(max * 0.6)) {
    return `${candidate.slice(0, lastSoft)}……`;
  }
  return `${candidate}……`;
}

const ADDRESS: Record<LetterType, string> = {
  'future-self': '亲爱的未来的我：',
  'past-self': '亲爱的过去的我：',
  'important-other': '致我此刻想起的人：',
  'cherish-now': '致此刻：',
};

const OPENING: Record<LetterType, string> = {
  'future-self': '写这封信的时候，我把这一刻认真留了下来。',
  'past-self': '有些话，我想回头说给那时的你听。',
  'important-other': '有些心意不必等到特别的时刻，我想在此刻把它写下来。',
  'cherish-now': '我想把眼前的这一刻，轻轻放下来。',
};

const CLOSINGS: Record<LetterType, Record<LetterStyle, string>> = {
  'future-self': {
    gentle:
      '未来的你，也许已经走过很远的路。希望你还记得这一刻的认真，记得那些看似微小、却真正让日子有分量的事。愿时间对你温柔一些，也愿你仍然愿意向眼前的生活走近一步。',
    natural:
      '我不知道读到这封信时，你会在哪里、过着怎样的日子。只希望你能认出今天写下这些话的我，也明白那时的我在认真生活。愿你把此刻的心意带在身上，慢慢往前走。',
    poetic:
      '时间像水，从指缝里过去，也会留下细微的纹理。愿未来的你，仍能听见此刻的心跳，仍对一块玉里的五千年保持好奇，也仍愿意为一束稻穗停下脚步。',
    documentary:
      '写下这封信的时间、地点和文字，都是真实发生过的。希望未来读到它时，你能借这些具体的记录，想起今天，也认出当时正在认真生活的自己。',
  },
  'past-self': {
    gentle:
      '那时的你也许还不知道后来会发生什么。没关系，我们已经一点点走到这里。愿你少一点自责，多一点耐心；也愿你知道，后来有人认真记得当时的你。',
    natural:
      '我知道你当时已经尽力了。那些不确定、笨拙和犹豫，都不是白费。现在的我，正试着更诚实地生活，也试着不把过去的你留在原地。',
    poetic:
      '那时候的风，或许和此刻不同。但请相信，你留下的每一个笨拙的瞬间，都在后来慢慢长成了路。你没有被辜负。',
    documentary:
      '后来的日子并没有一个简单的答案。我只想确认：你当时感受到的、选择的、坚持的，都被此刻的我认真记下了。',
  },
  'important-other': {
    gentle:
      '我不确定你现在正在经历什么，也不想用一句话概括你的生活。只希望这些文字能陪你一会儿。愿你被好好对待，也愿你有足够的勇气，去过自己想要的日子。',
    natural:
      '我没有想把话说得多漂亮，只是希望你明白：在某个普通的日子里，我认真地想起过你。照顾好自己。',
    poetic:
      '想把此刻的一点光寄给你。它不重，也不急，只希望在你需要的时候，落在你身边。',
    documentary:
      '这些话没有要求回音，也不代表某种结论。它们只是我在这个时刻留下的真实想法。愿你一切都好。',
  },
  'cherish-now': {
    gentle:
      '日子大多时候很普通，普通到容易被忽略。可正是这些微小的片刻，慢慢构成了我们的生活。谢谢此刻的自己，愿意停下来，看见它。',
    natural:
      '以后未必会常常想起这一刻，但把它写下来，至少让它有了一个位置。哪怕只是很普通的一天，也值得被记住。',
    poetic:
      '如果记忆是水，愿这一页是其中一枚安静的石头，多年后仍能在心里荡开一圈细纹。',
    documentary:
      '此刻已经过去，但记录让它有了可以返回的入口。以上是我此刻愿意留下的事实和感受。',
  },
};

const ARTIFACT_FRAMING = '这封信写在良渚「{artifact}」的故事旁。';

/**
 * Demo mode: clearly local, deterministic composition using ONLY what the user typed.
 * It never claims to have analysed images/video or invented events.
 */
export function generateDemoLetter(
  input: LetterGenerationInput,
  type: LetterType,
  style: LetterStyle,
): string {
  const memory = input.memory;
  const dateCN = formatChineseDate(memory.date).replace(' · ', '');
  const rawTitle = flatten(memory.title);
  const shortTitle = countTextLength(rawTitle) > 24 ? truncateAtBoundary(rawTitle, 24) : rawTitle;
  const cleanBody = flatten(memory.body);
  if (countTextLength(cleanBody) < 2) {
    throw new Error('请先写下一点文字，再生成时光信笺。');
  }
  const place = memory.place ? flatten(memory.place).slice(0, 28) : '';
  const mood = memory.mood ? flatten(memory.mood).slice(0, 12) : '';

  const contextParts = [`写下这些文字的时间，是${dateCN}${memory.time ? `，${memory.time}` : ''}`];
  if (place) contextParts.push(`地点在${place}`);
  if (mood) contextParts.push(`那时的心情是${mood}`);
  const context = `${contextParts.join('；')}。`;
  const artifact = input.artifactName;
  const artifactLine = ARTIFACT_FRAMING.replace('{artifact}', artifact);

  const makeQuote = (max: number) => `我在《${shortTitle}》里写下：「${truncateAtBoundary(cleanBody, max)}」`;
  let quoteLimit = 104;
  let content = '';

  for (let attempt = 0; attempt < 9; attempt += 1) {
    const parts = [
      ADDRESS[type],
      OPENING[type],
      context,
      artifactLine,
      makeQuote(quoteLimit),
      CLOSINGS[type][style],
    ];
    content = parts.join('\n\n');
    if (countTextLength(content) <= 300) break;
    quoteLimit = Math.max(24, quoteLimit - 14);
  }

  if (countTextLength(content) < 150) {
    const coda: Record<LetterStyle, string[]> = {
      gentle: ['愿这一点点心意，被时间好好收着。', '如果以后还会翻开这一页，希望它能让你想起，曾被认真对待的瞬间。'],
      natural: ['写到这里，我想说的差不多就是这样。', '剩下的，就交给以后的日子慢慢回答吧。'],
      poetic: ['纸短，时间却很长，愿它慢慢读到。', '等风再起时，这一页会替我记得今天。'],
      documentary: ['以上是此刻能够确认的全部。', '这段文字与当天的日期一起，作为一份真实的记录留存。'],
    };
    for (const sentence of coda[style]) {
      if (countTextLength(content) >= 150) break;
      content = `${content}\n\n${sentence}`;
    }
  }

  return content;
}

export async function generateLetter(
  input: LetterGenerationInput,
  type: LetterType,
  style: LetterStyle,
): Promise<LetterGenerationResult> {
  const mode = getAiMode();
  if (mode === 'demo') {
    return {
      content: generateDemoLetter(input, type, style),
      mode: 'demo',
      model: 'local-template-v1',
    };
  }

  const response = await fetch(getAiEndpoint(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type,
      style,
      memory: input.memory,
      artifactName: input.artifactName,
    }),
  });

  if (!response.ok) {
    let message = 'AI 信笺服务暂时不可用，请稍后再试。';
    try {
      const data = (await response.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      // Keep the friendly default message.
    }
    throw new Error(message);
  }

  const data = (await response.json()) as { content?: string; model?: string };
  if (!data.content || !data.content.trim()) {
    throw new Error('AI 服务没有返回可用内容，请重新尝试。');
  }
  return {
    content: data.content.trim(),
    mode: 'remote',
    model: data.model,
  };
}
