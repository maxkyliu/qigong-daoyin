import type { BreathRatio } from '../engine/types'
import type { Bilingual } from './acupoints'

/*
 * 研究怎麼說 — what the research says about the claims in the spec (§1.1–1.3, §8.5),
 * each graded by how well it is supported. Every citation here was checked
 * against the published paper's abstract.
 */

export type EvidenceLevel = 'strong' | 'promising' | 'unproven'

export interface Citation {
  readonly label: string
  readonly url?: string
}

export interface ResearchClaim {
  readonly id: string
  readonly level: EvidenceLevel
  /** The claim as it is usually stated. */
  readonly claim: Bilingual
  /** What the studies actually found. */
  readonly finding: Bilingual
  /** What it means for your practice. */
  readonly forYou?: Bilingual
  readonly sources: readonly Citation[]
}

export const EVIDENCE_LEVELS: readonly EvidenceLevel[] = ['strong', 'promising', 'unproven']

export const RESEARCH: readonly ResearchClaim[] = [
  {
    id: 'slow-breathing',
    level: 'strong',
    claim: { zh: '緩慢深長的呼吸能放鬆自律神經', en: 'Slow, deep breathing calms the autonomic nervous system' },
    finding: {
      zh: '一項匯總 223 個研究的統合分析發現，自主放慢呼吸會提高由迷走神經主導的心率變異度（HRV），在練習當下、練完即時及多次練習後都看得到。研究最常用的「共振」節奏約為每分鐘 6 次呼吸。',
      en: 'A meta-analysis of 223 studies found that voluntarily slowing the breath raises vagally mediated heart-rate variability (HRV): during practice, right after a session, and after weeks of practice. The "resonance" pace most studies use is about 6 breaths a minute.',
    },
    forYou: {
      zh: '這是本 App 呼吸節奏背後最紮實的科學依據；這個效果來自呼吸本身。',
      en: "This is the firmest science behind the app's breathing rhythm, and the effect comes from the breathing itself.",
    },
    sources: [
      { label: 'Laborde et al., Neurosci Biobehav Rev 2022', url: 'https://doi.org/10.1016/j.neubiorev.2022.104711' },
      { label: 'Lehrer & Gevirtz, Front Psychol 2014', url: 'https://doi.org/10.3389/fpsyg.2014.00756' },
    ],
  },
  {
    id: 'qigong-bp',
    level: 'promising',
    claim: { zh: '練氣功有助降血壓', en: 'Qigong helps lower blood pressure' },
    finding: {
      zh: '一篇系統性回顧納入 20 個隨機對照試驗、2,349 名高血壓患者，結果支持氣功有降壓作用，沒有嚴重不良反應；但多數試驗偏差風險高，作者呼籲做更嚴謹、追蹤更長的研究。',
      en: 'A systematic review of 20 randomised trials with 2,349 people with high blood pressure found results in favour of qigong, with no serious side effects. Most trials had a high risk of bias, and the authors call for more rigorous, longer studies.',
    },
    forYou: {
      zh: '可以當作生活調養的一部分，但不能取代降壓藥或醫生的建議。',
      en: 'Treat it as part of a healthy routine, never as a replacement for medication or medical advice.',
    },
    sources: [{ label: 'Xiong et al., Medicine 2015', url: 'https://doi.org/10.1097/MD.0000000000000352' }],
  },
  {
    id: 'qigong-stress',
    level: 'promising',
    claim: { zh: '練氣功能減壓、舒緩焦慮', en: 'Qigong eases stress and anxiety' },
    finding: {
      zh: '針對健康成年人的統合分析發現，氣功練習能減輕壓力與焦慮；不過只有少數幾個隨機試驗，方法上也有缺陷。',
      en: 'A meta-analysis in healthy adults found qigong reduced stress and anxiety, but it rests on only a few randomised trials with methodological flaws.',
    },
    sources: [{ label: 'Wang et al., BMC Complement Altern Med 2014', url: 'https://doi.org/10.1186/1472-6882-14-8' }],
  },
  {
    id: 'fmri',
    level: 'promising',
    claim: {
      zh: 'fMRI 證實刺激內關、百會會激活特定腦區',
      en: 'fMRI proves that stimulating Neiguan or Baihui activates specific brain areas',
    },
    finding: {
      zh: '匯總 149 篇針刺腦影像研究的回顧顯示，針刺確實會改變感覺皮質、邊緣系統等腦區的活動；但真針與假針之間唯一一致的差別在中扣帶迴，各研究結果並不一致。「某個穴位對應某個腦區」的說法仍未確立。',
      en: 'A review of 149 brain-imaging studies of acupuncture shows it does change activity in areas such as the sensory cortex and limbic system. The only consistent difference between real and sham needling was in the middle cingulate, and results varied between studies. "This point activates that brain area" is not established.',
    },
    sources: [{ label: 'Huang et al., PLoS ONE 2012', url: 'https://doi.org/10.1371/journal.pone.0032960' }],
  },
  {
    id: 'skin-resistance',
    level: 'unproven',
    claim: { zh: '穴位皮膚電阻較低、電容較高', en: 'Acupoints have lower skin resistance and higher capacitance' },
    finding: {
      zh: '系統性回顧中，9 個穴位研究有 5 個發現電阻較低，但研究質量普遍偏弱、樣本小、干擾因素多（例如皮膚濕度、探頭壓力）。作者結論：證據不足以說明穴位在電學上與周圍皮膚有分別。',
      en: 'In a systematic review, 5 of 9 point studies found lower resistance, but study quality was generally weak, samples small, and confounders many (skin moisture, probe pressure). The authors concluded the evidence does not show acupoints are electrically distinct.',
    },
    sources: [{ label: 'Ahn et al., Bioelectromagnetics 2008', url: 'https://doi.org/10.1002/bem.20403' }],
  },
  {
    id: 'infrared',
    level: 'unproven',
    claim: { zh: '穴位溫度比周圍高 0.5–1 ℃，紅外線可見經絡', en: 'Acupoints are 0.5–1 °C warmer, and meridians show up in infrared' },
    finding: {
      zh: '有研究以紅外熱像檢驗，未能在任何受試者身上看到經絡結構，看似線狀的影像來自光學假象；其他團隊對此有不同意見，爭論仍在。',
      en: 'An infrared thermography study found no meridian structures in any volunteer; apparent lines were optical artefacts. Other groups dispute this, and the debate continues.',
    },
    sources: [{ label: 'Litscher, BioMed Eng OnLine 2005', url: 'https://doi.org/10.1186/1475-925X-4-38' }],
  },
  {
    id: 'micro-channels',
    level: 'unproven',
    claim: {
      zh: '經絡是組織間隙中運行氣體的微通道，聲波沿經雙向傳導',
      en: 'Meridians are micro-channels carrying gas through the tissues, conducting sound both ways',
    },
    finding: {
      zh: '這是少數研究團隊提出的假說，尚未有獨立團隊重複驗證，主流解剖學也未發現這類結構。可以當作有趣的研究方向，但不宜當成既定事實。',
      en: 'This is a hypothesis from a few research groups. It has not been independently replicated, and mainstream anatomy has not found such structures. An interesting research direction, not an established fact.',
    },
    sources: [{ label: '杜志明「間隙微通道」假說（規範指南 §1.1 所引）' }],
  },
  {
    id: 'nerve-overlap',
    level: 'unproven',
    claim: { zh: '99.6% 的穴位與神經分支密切相關', en: '99.6% of acupoints are closely linked to nerve branches' },
    finding: {
      zh: '許多穴位確實位於神經或血管附近，解剖上說得通；但「99.6%」這個數字我們找不到可查證的原始研究，因此不作為事實引用。',
      en: 'Many acupoints do lie near nerves or blood vessels, which makes anatomical sense, but we could not find a verifiable original study for the 99.6% figure, so we do not present it as fact.',
    },
    sources: [{ label: '規範指南 §1.3（未附原始出處）' }],
  },
  {
    id: 'breath-hold-strain',
    level: 'strong',
    claim: { zh: '閉氣用力會使血壓急升', en: 'Straining with the breath held makes blood pressure spike' },
    finding: {
      zh: '一項以導管直接量測動脈壓的研究中，五位健美選手做單臂彎舉直到力竭時，平均血壓高峰達 255/190 mmHg。作者認為肌肉擠壓血管、升壓反射，加上閉氣（瓦氏動作）三者疊加，造成血壓極度升高。',
      en: 'A study that measured arterial pressure directly by catheter found that in five bodybuilders doing single-arm curls to failure, blood pressure peaked at a mean of 255/190 mmHg. The authors put it down to muscles squeezing the blood vessels, a strong pressor reflex and the held breath (Valsalva manoeuvre) adding together.',
    },
    forYou: {
      zh: '這就是硬氣功、少林風格的「停」要短、要輕的原因；有高血壓、心臟病、青光眼或懷孕時，用力時不要閉氣。',
      en: 'This is why hard qigong and the Shaolin style keep the hold short and gentle. With high blood pressure, heart disease, glaucoma or in pregnancy, never hold your breath while straining.',
    },
    sources: [{ label: 'MacDougall et al., J Appl Physiol 1985', url: 'https://doi.org/10.1152/jappl.1985.58.3.785' }],
  },
  {
    id: 'soft-landing',
    level: 'strong',
    claim: { zh: '輕功落地輕，靠的是屈膝緩衝', en: 'Qinggong’s light landings come from cushioning with the legs' },
    finding: {
      zh: '這首先是基本力學：停下來的距離越長，地面衝擊力越小。實驗也一致：八位女性運動員從 59 公分高落下，「軟著地」時髖、膝吸收較多能量，肌肉吸收的動能比「硬著地」多，衝擊主要由大關節化開。',
      en: 'This is basic mechanics first: the longer the stopping distance, the smaller the force from the ground. Experiments agree: when eight female athletes dropped from 59 cm, soft landings had the hips and knees absorb more energy, and the muscles soaked up more of the body’s kinetic energy than in stiff landings.',
    },
    forYou: {
      zh: '「硬氣功與輕功」頁面的落地計算就是用這個原理。',
      en: 'The landing calculator on the hard qigong and qinggong page uses exactly this.',
    },
    sources: [{ label: 'Devita & Skelly, Med Sci Sports Exerc 1992', url: 'https://doi.org/10.1249/00005768-199201000-00018' }],
  },
  {
    id: 'liuzijue',
    level: 'promising',
    claim: { zh: '六字訣能改善呼吸功能', en: 'The six healing sounds (Liuzijue) improve breathing' },
    finding: {
      zh: '一篇統合分析納入 14 個隨機對照試驗、920 名穩定期慢性阻塞性肺病（COPD）患者，六字訣讓六分鐘步行距離平均多走約 18 公尺，喘的感覺也減輕。作者提醒，試驗方法有偏差、也可能有安慰劑效應，需要更多研究確認。',
      en: 'A meta-analysis of 14 randomised trials with 920 people with stable COPD found Liuzijue added about 18 m to the six-minute walk on average and eased breathlessness. The authors warn of methodological bias and a possible placebo effect, and call for more research.',
    },
    forYou: {
      zh: '長而穩的吐氣本身就是一種呼吸訓練；有肺病的人可以當作肺復健的輔助，但不能取代治療。這裡的研究對象是肺病患者，對健康的人效果未知。',
      en: 'A long, steady out-breath is breathing training in itself. With lung disease, use it alongside pulmonary rehab, not instead of treatment. The studies were in people with COPD; the effect in healthy people is unknown.',
    },
    sources: [{ label: 'Xiao et al., BMC Complement Med Ther 2020', url: 'https://doi.org/10.1186/s12906-020-03104-1' }],
  },
  {
    id: 'yijinjing',
    level: 'promising',
    claim: { zh: '易筋經能強筋壯骨', en: 'Yijinjing strengthens sinew and bone' },
    finding: {
      zh: '一篇統合分析納入 10 個隨機對照試驗、590 名 60 歲以上長者：練易筋經後，從椅子起身、從蹲到站的表現進步明顯，握力有小幅進步；但肩關節柔軟度、坐姿體前彎沒有明顯差異。各研究結果並不一致。',
      en: 'A meta-analysis of 10 randomised trials with 590 people over 60 found clear gains in rising from a chair and from a squat, and a small gain in grip strength, but no clear difference in shoulder flexibility or the sit-and-reach test. Results varied between studies.',
    },
    forYou: {
      zh: '本 App 的易筋經暖身只有幾分鐘，目的是活動脊柱、準備靜坐，不等於這些研究中長期、規律的鍛鍊。',
      en: 'The app’s Yijinjing warm-up lasts a few minutes, to loosen the spine before sitting; it is not the months of regular training these studies used.',
    },
    sources: [{ label: 'Effects of Yi Jin Jing in older individuals, Front Med 2024', url: 'https://doi.org/10.3389/fmed.2024.1441858' }],
  },
  {
    id: 'ziwu',
    level: 'unproven',
    claim: { zh: '子午流注：十二經氣血按時辰輪流旺盛', en: 'Ziwu liuzhu: each meridian’s qi peaks in its own two-hour slot' },
    finding: {
      zh: '身體確實有「時鐘」：腦部的視交叉上核是主時鐘，肝臟等多數器官也有自己的晝夜節律，代謝隨時間起伏。但「每條經絡各旺兩小時、依序輪替」這個對應，目前沒有對照研究檢驗過。',
      en: 'The body really does keep time: a master clock in the brain (the suprachiasmatic nucleus) sets the pace, and most organs, such as the liver, have their own daily rhythms that shape metabolism. But the specific idea of each meridian peaking for two hours in turn has not been tested in controlled studies.',
    },
    forYou: {
      zh: '把子午流注圓盤當作傳統文化與學習的地圖；選練習時間，以自己方便、能規律為主。',
      en: 'Treat the ziwu wheel as a map of tradition and a learning aid; choose your practice time for what suits you and lets you keep it up.',
    },
    sources: [{ label: 'Mohawk, Green & Takahashi, Annu Rev Neurosci 2012', url: 'https://doi.org/10.1146/annurev-neuro-060909-153128' }],
  },
  {
    id: 'zangfu',
    level: 'unproven',
    claim: { zh: '中醫的「肝、脾、腎」就是解剖學上的器官', en: 'Chinese medicine’s “liver, spleen, kidney” are the anatomical organs' },
    finding: {
      zh: '中醫的臟腑是「綜合的功能單位」，超出解剖形態的範圍，主要由生活經驗與臨床實踐歸納而來。例如中醫的「脾」主管消化吸收，而解剖學的脾臟負責過濾血液與免疫，兩者不同。',
      en: 'In Chinese medicine the zang-fu are “synthetic functional units” that go beyond anatomical form, drawn mainly from experience and clinical practice. For example, the TCM “spleen” governs digestion and absorption, while the anatomical spleen filters blood and supports immunity: they are not the same.',
    },
    forYou: {
      zh: '十二經絡立體圖裡發光的臟腑，是標示傳統說法中的位置與歸屬，不是解剖示意。',
      en: 'The glowing organs in the 12-meridian 3D view mark where tradition places them, not anatomy.',
    },
    sources: [{ label: 'Liao, Dang & Pan, Integr Med Int 2017', url: 'https://doi.org/10.1159/000455853' }],
  },
]

/** Breaths per minute for a rhythm, to one decimal. */
export const breathsPerMinute = (r: BreathRatio): number => Math.round(600 / (r.inhale + r.hold + r.exhale)) / 10
