export interface SeriesCard {
  slug: string;
  order: number;
  seriesLabel: string;
  archiveCode: string;
  name: string;
  englishName: string;
  ipName: string;
  contentStatus: 'complete' | 'pending';
  thumb: string;
  accent: string;
  /** Only the current site is internal; the other four resolve to the main 良渚灵韵 site. */
  externalUrl?: string;
}

export const MAIN_SITE = 'https://feizhong278-ui.github.io/liangzhulingyun';

export const seriesCards: SeriesCard[] = [
  {
    slug: 'yucong',
    order: 1,
    seriesLabel: 'NO. 01 / 05',
    archiveCode: 'LZ · YC 01',
    name: '玉琮',
    englishName: 'JADE CONG',
    ipName: '小玉',
    contentStatus: 'complete',
    thumb: '/assets/series/yucong.webp',
    accent: '#7C8A7B',
    externalUrl: `${MAIN_SITE}/artifact/yucong`,
  },
  {
    slug: 'taogui',
    order: 2,
    seriesLabel: 'NO. 02 / 05',
    archiveCode: 'LZ · TG 02',
    name: '陶袋足鬶',
    englishName: 'POTTERY GUI',
    ipName: '陶陶',
    contentStatus: 'pending',
    thumb: '/assets/series/taogui.webp',
    accent: '#A87347',
    externalUrl: `${MAIN_SITE}/artifact/taogui`,
  },
  {
    slug: 'qibei',
    order: 3,
    seriesLabel: 'NO. 03 / 05',
    archiveCode: 'LZ · QB 03',
    name: '嵌玉漆杯',
    englishName: 'LACQUER CUP WITH JADE INLAY',
    ipName: '漆瑶',
    contentStatus: 'pending',
    thumb: '/assets/series/qibei.webp',
    accent: '#9B4A38',
    externalUrl: `${MAIN_SITE}/artifact/qibei`,
  },
  {
    slug: 'caihu',
    order: 4,
    seriesLabel: 'NO. 04 / 05',
    archiveCode: 'LZ · CH 04',
    name: '彩绘贯耳壶',
    englishName: 'PAINTED JAR WITH HANDLES',
    ipName: '彩壶',
    contentStatus: 'pending',
    thumb: '/assets/series/caihu.svg',
    accent: '#A3885E',
    externalUrl: `${MAIN_SITE}/artifact/caihu`,
  },
  {
    slug: 'taoding',
    order: 5,
    seriesLabel: 'NO. 05 / 05',
    archiveCode: 'LZ · TD 05',
    name: '鱼鳍形足陶鼎',
    englishName: 'POTTERY DING WITH FIN-SHAPED LEGS',
    ipName: '鼎禾',
    contentStatus: 'pending',
    thumb: '/assets/artifacts/taoding/artifact.webp',
    accent: '#A6613F',
  },
];
