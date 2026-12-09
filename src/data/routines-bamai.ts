import type { Routine, RoutineStep } from '../engine/types'

/*
 * 開通八脈法 — four stages (spec §4.1 and §8.2).
 * Stage 1 uses the side figure; stages 2–4 use the front figure, where `mirror`
 * runs the flow down both arms / legs at once.
 */

const PREPARE: RoutineStep = {
  id: 'prepare',
  phase: 'prepare',
  points: ['dantian'],
  color: 'neutral',
  fixedSecs: 12,
  captionKey: 'step.prepare',
}

const CLOSE: RoutineStep = {
  id: 'close',
  phase: 'close',
  points: ['dantian'],
  color: 'neutral',
  fixedSecs: 12,
  captionKey: 'step.close',
}

/** Stage 1 — Ren/Du main axis: up the back from Huiyin, down the front back to Huiyin. */
export const BM1_AXIS: Routine = {
  id: 'bamai1',
  titleKey: 'routine.bm1.title',
  view: 'side',
  loopBar: {
    titleKey: 'loop.bm1.title',
    segments: [
      { stepId: 'du-up', labelKey: 'loop.bm1.du' },
      { stepId: 'ren-down', labelKey: 'loop.bm1.ren' },
    ],
  },
  prepare: PREPARE,
  cycle: [
    {
      id: 'du-up',
      phase: 'inhale',
      points: ['huiyin', 'weilu', 'mingmen', 'jiaji', 'dazhui', 'fengfu', 'yuzhen', 'baihui'],
      color: 'yang',
      captionKey: 'step.bm1.up',
    },
    {
      id: 'ren-down',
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
        'huiyin',
      ],
      color: 'yin',
      bridge: true,
      captionKey: 'step.bm1.down',
    },
  ],
  close: CLOSE,
}

const BELT_UP: RoutineStep = {
  id: 'belt-up',
  phase: 'inhale',
  points: ['huiyin', 'dantian', 'shenque', 'daimai', 'shenshu', 'geshu', 'jianjing'],
  color: 'yang',
  mirror: true,
  captionKey: 'step.bm2.belt',
}

const ARMS_OUT: RoutineStep = {
  id: 'arms-out',
  phase: 'exhale',
  points: ['jianjing', 'jianyu', 'quchi', 'waiguan', 'zhongchong', 'laogong'],
  color: 'yin',
  mirror: true,
  captionKey: 'step.bm2.arms',
}

const ARMS_IN: RoutineStep = {
  id: 'arms-in',
  phase: 'inhale',
  points: ['laogong', 'neiguan', 'quze', 'tianquan', 'ruzhong'],
  color: 'yang',
  mirror: true,
  captionKey: 'step.bm2.palms',
}

const CHEST_DOWN: RoutineStep = {
  id: 'chest-down',
  phase: 'exhale',
  points: ['ruzhong', 'daheng', 'shenque', 'dantian', 'huiyin'],
  color: 'yin',
  mirror: true,
  captionKey: 'step.bm2.down',
}

/** Stage 2 — Belt vessel and the arm network. Upper-body front view. */
export const BM2_BELT_ARMS: Routine = {
  id: 'bamai2',
  titleKey: 'routine.bm2.title',
  view: 'front',
  viewBox: '30 20 240 445',
  prepare: PREPARE,
  cycle: [BELT_UP, ARMS_OUT, ARMS_IN, CHEST_DOWN],
  close: CLOSE,
}

const LEGS_OUT: RoutineStep = {
  id: 'legs-out',
  phase: 'exhale',
  points: ['jianggong', 'huiyin', 'huantiao', 'fengshi', 'yanglingquan', 'xuanzhong', 'shenmai', 'zhiyin', 'yongquan'],
  color: 'yin',
  mirror: true,
  captionKey: 'step.bm3.legs',
}

const LEGS_IN: RoutineStep = {
  id: 'legs-in',
  phase: 'inhale',
  points: ['yongquan', 'zhaohai', 'sanyinjiao', 'yinlingquan', 'yinbao', 'huiyin', 'dantian'],
  color: 'yang',
  mirror: true,
  captionKey: 'step.bm3.soles',
}

/** Stage 3 — Qiao and Wei vessels of the legs, grounding at Yongquan. Full-body front view. */
export const BM3_LEGS: Routine = {
  id: 'bamai3',
  titleKey: 'routine.bm3.title',
  view: 'front',
  prepare: PREPARE,
  cycle: [
    {
      id: 'heart-up',
      phase: 'inhale',
      points: ['huiyin', 'dantian', 'jianggong'],
      color: 'yang',
      captionKey: 'step.bm3.heart',
    },
    LEGS_OUT,
    LEGS_IN,
    {
      id: 'settle',
      phase: 'exhale',
      points: ['dantian', 'huiyin'],
      color: 'yin',
      captionKey: 'step.bm3.settle',
    },
  ],
  close: CLOSE,
}

/** 衝脈 runs up the body's central axis; drawn lit in stage 4. */
const CHONG: RoutineStep = {
  id: 'chong',
  phase: 'inhale',
  points: ['huiyin', 'dantian', 'shenque', 'jianggong', 'tiantu', 'baihui'],
  color: 'yang',
  captionKey: 'step.bm4.expand',
}

/** Stage 4 — all eight vessels lit; the aura expands from the Dantian with each breath. */
export const BM4_ALL: Routine = {
  id: 'bamai4',
  titleKey: 'routine.bm4.title',
  view: 'front',
  view3d: true,
  backdrop: [CHONG, BELT_UP, ARMS_OUT, ARMS_IN, LEGS_OUT, LEGS_IN],
  prepare: PREPARE,
  cycle: [
    { id: 'aura-out', phase: 'inhale', points: ['dantian'], color: 'yang', aura: true, captionKey: 'step.bm4.expand' },
    { id: 'aura-in', phase: 'exhale', points: ['dantian'], color: 'yin', aura: true, captionKey: 'step.bm4.settle' },
  ],
  close: CLOSE,
}

export const BA_MAI_STAGES: readonly Routine[] = [BM1_AXIS, BM2_BELT_ARMS, BM3_LEGS, BM4_ALL]
