import type { Bilingual } from './acupoints'

export interface Source {
  readonly id: number
  readonly title: string
  readonly kind: Bilingual
  readonly url?: string
}

/** Reference list supplied by the project owner. Only entries with a known public URL are linked. */
export const SOURCES: readonly Source[] = [
  {
    id: 1,
    title: '人體穴道功能全解析：掌握人體穴位功效與按摩方法，科學理解經絡奧秘 — 禪香不二',
    kind: { zh: '網路文章', en: 'Web article' },
    url: 'https://www.inzense.com.tw/functions-of-human-acupoints-complete-guide-effects-massage-methods-and-scientific-understanding-of-meridians/',
  },
  {
    id: 2,
    title: '任脈 — 維基百科',
    kind: { zh: '百科', en: 'Encyclopedia' },
    url: 'https://zh.wikipedia.org/zh-tw/%E4%BB%BB%E8%84%88',
  },
  {
    id: 3,
    title: '督脈 — 維基百科',
    kind: { zh: '百科', en: 'Encyclopedia' },
    url: 'https://zh.wikipedia.org/zh-tw/%E7%9D%A3%E8%84%88',
  },
  {
    id: 4,
    title: '氣功 — 維基百科',
    kind: { zh: '百科', en: 'Encyclopedia' },
    url: 'https://zh.wikipedia.org/zh-tw/%E6%B0%A3%E5%8A%9F',
  },
  {
    id: 5,
    title: 'The Nature of Acupuncture Points and Meridians 也谈经络与穴位的物理本质',
    kind: { zh: '期刊論文', en: 'Journal article' },
    url: 'https://dx.doi.org/10.12677/tcm.2012.13003',
  },
  {
    id: 6,
    title: '氣功理念20要素：（4）想法變能量？氣功教你啟動「意念」這個內在引擎 — 白雁時尚氣功',
    kind: { zh: '網路文章', en: 'Web article' },
  },
  {
    id: 7,
    title: '開通八脈法 “The Eight Extraordinary Meridian Meditation Method” — 李章智 | 樂活養生',
    kind: { zh: 'YouTube 影片（李章智TaiChi）', en: 'YouTube video (李章智TaiChi)' },
  },
  {
    id: 8,
    title: '國立台灣大學炁功課程講義 — 黃欽永教授',
    kind: { zh: 'PDF 講義', en: 'PDF lecture notes' },
  },
  {
    id: 9,
    title: '氣功築基法 — 黃漢立',
    kind: { zh: '書籍（PDF）', en: 'Book (PDF)' },
  },
  {
    id: 10,
    title: '舒緩痛症的穴位按摩',
    kind: { zh: 'PDF 簡報', en: 'PDF presentation' },
  },
]
