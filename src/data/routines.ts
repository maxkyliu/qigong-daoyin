import { isCardRoutineId } from './meridianBreath'
import { isSoundRoutineId } from './sixSounds'
import { WARMUP_ROUTINE_ID } from './yijinjing'
import type { BreathRatio, Routine } from '../engine/types'
import { BA_MAI_STAGES } from './routines-bamai'
import { LIU_MAI_ROUTINES } from './liumai'

/** 小周天 — Microcosmic Orbit (全真道龍門宗功法, spec §3.2 and §8.1). */
export const XIAO_ZHOU_TIAN: Routine = {
  id: 'xiaozhoutian',
  titleKey: 'routine.xzt.title',
  view: 'side',
  prepare: {
    id: 'prepare',
    phase: 'prepare',
    points: ['dantian'],
    color: 'neutral',
    fixedSecs: 12,
    captionKey: 'step.prepare',
  },
  cycle: [
    {
      id: 'rise',
      phase: 'inhale',
      points: ['dantian', 'huiyin', 'weilu', 'mingmen', 'jiaji', 'dazhui', 'fengfu', 'yuzhen', 'baihui'],
      color: 'yang',
      captionKey: 'step.rise',
    },
    {
      id: 'hold',
      phase: 'hold',
      points: ['baihui'],
      color: 'yang',
      captionKey: 'step.hold',
    },
    {
      id: 'swirl',
      phase: 'circle',
      points: ['baihui'],
      color: 'yang',
      swirl: true,
      captionKey: 'step.swirl',
    },
    {
      id: 'descend',
      phase: 'exhale',
      points: [
        'baihui',
        'yintang',
        'shuigou',
        'chengjiang',
        'lianquan',
        'tiantu',
        'danzhong',
        'zhongwan',
        'shenque',
        'qihai',
        'guanyuan',
        'dantian',
      ],
      color: 'yin',
      bridge: true,
      captionKey: 'step.descend',
    },
  ],
  close: {
    id: 'close',
    phase: 'close',
    points: ['dantian'],
    color: 'neutral',
    fixedSecs: 12,
    captionKey: 'step.close',
  },
}

export const ROUTINES: readonly Routine[] = [XIAO_ZHOU_TIAN, ...BA_MAI_STAGES, ...LIU_MAI_ROUTINES]

const ROUTINE_BY_ID: ReadonlyMap<string, Routine> = new Map(ROUTINES.map((r) => [r.id, r]))

/** Look up a routine by id (e.g. from the URL); unknown ids fall back to 小周天. */
/** Id under which a whole 八脈 run (all four stages in one session) is recorded. */
export const BAMAI_FLOW_ID = 'bamai-flow'

/** Title of a recorded routine, or null for ids the app no longer knows. */
export const routineTitleKey = (id: string | undefined): string | null => {
  if (id === BAMAI_FLOW_ID) return 'routine.bamaiFlow.title'
  if (isCardRoutineId(id)) return 'mer.card.title'
  if (isSoundRoutineId(id)) return 'sounds.title'
  if (id === WARMUP_ROUTINE_ID) return 'warmup.title'
  return (id && ROUTINE_BY_ID.get(id)?.titleKey) ?? null
}

export const findRoutine = (id: string | undefined): Routine => (id && ROUTINE_BY_ID.get(id)) || XIAO_ZHOU_TIAN

export interface CourseStage {
  /** i18n prefix: learn.<key>.title / .breath / .mind / .points */
  readonly key: string
  /** Routine that practises just this stage. */
  readonly routineId?: string
}

export interface Course {
  readonly id: 'xzt' | 'bamai'
  readonly titleKey: string
  readonly routineId: string
  readonly stages: readonly CourseStage[]
}

export const COURSES: readonly Course[] = [
  {
    id: 'xzt',
    titleKey: 'learn.title',
    routineId: XIAO_ZHOU_TIAN.id,
    stages: ['prepare', 'rise', 'swirl', 'descend', 'close'].map((key) => ({ key })),
  },
  {
    id: 'bamai',
    titleKey: 'learn.bamai.title',
    routineId: BA_MAI_STAGES[0].id,
    stages: BA_MAI_STAGES.map((r, i) => ({ key: `bm${i + 1}`, routineId: r.id })),
  },
]

export const findCourse = (id: string | undefined): Course => COURSES.find((c) => c.id === id) ?? COURSES[0]

export interface RatioPreset {
  readonly id: string
  readonly labelKey: string
  readonly ratio: BreathRatio
}

export const RATIO_PRESETS: readonly RatioPreset[] = [
  { id: 'beginner', labelKey: 'preset.beginner', ratio: { inhale: 4, hold: 0, exhale: 6 } },
  { id: 'standard', labelKey: 'preset.standard', ratio: { inhale: 4, hold: 2, exhale: 6 } },
  { id: 'deep', labelKey: 'preset.deep', ratio: { inhale: 5, hold: 3, exhale: 8 } },
]
