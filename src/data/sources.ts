import type { Bilingual } from './acupoints'

export interface Source {
  readonly id: number
  readonly title: string
  readonly kind: Bilingual
  readonly url?: string
}

const WEB = { zh: '網頁', en: 'Web page' }
const ARTICLE = { zh: '網路文章', en: 'Web article' }
const WIKI = { zh: '百科', en: 'Encyclopedia' }
const wiki = (title: string): string => `https://zh.wikipedia.org/zh-tw/${encodeURIComponent(title)}`

/**
 * The guide's reference list (§9), in its order. Entries link to the source's own public
 * page where one was found and checked; the 易筋經 magazine column has none.
 */
export const SOURCES: readonly Source[] = [
  {
    id: 1,
    title: 'Emei Healing Qigong — Tai Chi Academy',
    kind: WEB,
    url: 'https://taichiacademy.com.au/emei-healing-qigong/',
  },
  { id: 2, title: 'Shaolin Vs. Wudang — Daoist Gate', kind: WEB, url: 'https://daoistgate.com/shaolin-vs-wudang/' },
  {
    id: 3,
    title: 'The Nature of Acupuncture Points and Meridians 也谈经络与穴位的物理本质',
    kind: { zh: '期刊論文', en: 'Journal article' },
    url: 'https://dx.doi.org/10.12677/tcm.2012.13003',
  },
  { id: 4, title: 'Training — Emei Wisdom Center', kind: WEB, url: 'https://www.emeiwisdom.com/en/training.html' },
  {
    id: 5,
    title: '人體穴道功能全解析：掌握人體穴位功效與按摩方法，科學理解經絡奧秘 — 禪香不二',
    kind: ARTICLE,
    url: 'https://www.inzense.com.tw/functions-of-human-acupoints-complete-guide-effects-massage-methods-and-scientific-understanding-of-meridians/',
  },
  { id: 6, title: '任脈 — 維基百科', kind: WIKI, url: wiki('任脈') },
  { id: 7, title: '健康與您 — 強身健體「易筋經」（文：KK，頁 52–55）', kind: { zh: '雜誌專欄（PDF）', en: 'Magazine column (PDF)' } },
  {
    id: 8,
    title: '功夫四川｜走進武俠世界 了解峨眉派 — 學習強國',
    kind: ARTICLE,
    url: 'https://article.xuexi.cn/html/15539445844755136892.html',
  },
  {
    id: 9,
    title: '國立台灣大學炁功課程講義：全真道龍門宗小周天功法 — 黃欽永教授',
    kind: { zh: 'PDF 講義', en: 'PDF lecture notes' },
    url: 'https://homepage.ntu.edu.tw/~hwangcy/course/qi/qi209.pdf',
  },
  { id: 10, title: '少林派 — 維基百科', kind: WIKI, url: wiki('少林派') },
  {
    id: 11,
    title: '武當 vs 少林(北) vs 少林(南) vs 峨嵋 — r/kungfu, Reddit',
    kind: { zh: '網路論壇', en: 'Forum discussion' },
    url: 'https://www.reddit.com/r/kungfu/comments/1bj4nc7/',
  },
  { id: 12, title: '武當太極拳 — 維基百科', kind: WIKI, url: wiki('武當太極拳') },
  { id: 13, title: '氣功 — 維基百科', kind: WIKI, url: wiki('氣功') },
  {
    id: 14,
    title: '氣功理念20要素：（4）想法變能量？氣功教你啟動「意念」這個內在引擎 — 白雁時尚氣功',
    kind: ARTICLE,
    url: 'https://e-qi.org/qigong_article_4_belief',
  },
  { id: 15, title: '氣功築基法（原理與練習） — 黃漢立', kind: { zh: '書籍（作者網站）', en: 'Book (author’s site)' }, url: 'https://hwanghl.com/books/' },
  { id: 16, title: '督脈 — 維基百科', kind: WIKI, url: wiki('督脈') },
  {
    id: 17,
    title: '舒緩痛症的穴位按摩 — 朱遠婷醫師，香港防癆會',
    kind: { zh: 'PDF 簡報（嶺南大學）', en: 'PDF slides (Lingnan University)' },
    url: 'https://www.ln.edu.hk/apias/f/page/108345/Care-in-Carer_2.pdf',
  },
  { id: 18, title: '輕功 — 維基百科', kind: WIKI, url: wiki('輕功') },
  {
    id: 19,
    title: '開通八脈法 “The Eight Extraordinary Meridian Meditation Method” — 李章智 | 樂活養生',
    kind: { zh: 'YouTube 影片', en: 'YouTube video' },
    url: 'https://www.youtube.com/watch?v=ubNIab150B4',
  },
]
