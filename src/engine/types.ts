/** `circle`: the 百會 swirl, done with soft natural breathing after the brief hold. */
export type Phase = 'prepare' | 'inhale' | 'hold' | 'circle' | 'exhale' | 'close'

/** Colour family of the flow: yang = rising amber/gold, yin = descending jade/teal. */
export type FlowColor = 'yang' | 'yin' | 'neutral'

export interface BreathRatio {
  readonly inhale: number
  readonly hold: number
  readonly exhale: number
}

/** One step of a routine. Duration comes from the breath ratio unless `fixedSecs` is set. */
export interface RoutineStep {
  readonly id: string
  readonly phase: Phase
  /** Acupoint ids the flow travels through, in order. One id = a stationary focus. */
  readonly points: readonly string[]
  readonly color: FlowColor
  /** Swirl around the last point: N circles clockwise, then N counter-clockwise (N from settings). */
  readonly swirl?: boolean
  /** Show the 搭鵲橋 (tongue touching palate) bridge as active. */
  readonly bridge?: boolean
  /** Front view only: also run the flow along the left-right mirror image (arms, legs, belt). */
  readonly mirror?: boolean
  /** Expand the aura from the Dantian on inhale and settle it on exhale. */
  readonly aura?: boolean
  readonly fixedSecs?: number
  /** i18n key of the instruction shown while this step plays. */
  readonly captionKey: string
}

/** Which body figure a routine is drawn on. */
export type BodyView = 'side' | 'front' | 'arm'

/** A progress bar that fills along the cycle's steps (spec §8.2 stage 1 「主軸連通」). */
export interface LoopBarSpec {
  readonly titleKey: string
  readonly segments: readonly { readonly stepId: string; readonly labelKey: string }[]
}

export interface Routine {
  readonly id: string
  readonly titleKey: string
  readonly view: BodyView
  /** SVG viewBox; defaults to the full figure for the view. */
  readonly viewBox?: string
  /** Points to label on the figure; defaults to the key points the routine passes through. */
  readonly labels?: readonly string[]
  readonly loopBar?: LoopBarSpec
  /** Offer the 360° rotating 3D view (spec §8.2 stage 4). */
  readonly view3d?: boolean
  /** Channels drawn lit the whole time (stage 4: all eight meridians open). */
  readonly backdrop?: readonly RoutineStep[]
  readonly prepare: RoutineStep
  readonly cycle: readonly RoutineStep[]
  readonly close: RoutineStep
}

export interface TimelineSegment {
  readonly step: RoutineStep
  /** 0-based cycle number; -1 for prepare, `cycles` for close. */
  readonly cycle: number
  readonly start: number
  readonly duration: number
}

export interface Timeline {
  readonly segments: readonly TimelineSegment[]
  readonly total: number
  readonly cycles: number
}

export interface TimelineSample {
  readonly segmentIndex: number
  readonly segment: TimelineSegment
  /** 0..1 progress through the current segment. */
  readonly progress: number
  /** Seconds left in the current segment. */
  readonly remaining: number
  readonly finished: boolean
}
