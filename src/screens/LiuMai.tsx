import { useState, type CSSProperties } from 'react'
import { HandFigure } from '../components/figures/HandFigure'
import { ScreenHeader } from '../components/ScreenHeader'
import { getAcupoint, pointIn } from '../data/acupoints'
import { findSword, swordRoutineId, SWORDS, type Sword } from '../data/liumai'
import { smoothPath, type Point } from '../engine/geometry'
import { useI18n } from '../i18n/I18nProvider'

const RAY_LENGTH = 64

interface LiuMaiProps {
  /** Sword to show first (from the URL); unknown ids show 少商. */
  initialId?: string
  onBack: () => void
  onPractice: (routineId: string) => void
}

const handPoints = (sword: Sword): Point[] => sword.channel.map((id) => pointIn(id, 'hand'))

/** A beam leaving the fingertip in the direction the channel arrives. */
function rayEnd(sword: Sword): Point {
  const pts = handPoints(sword)
  const tip = pts[pts.length - 1]
  const prev = pts[pts.length - 2]
  const dx = tip.x - prev.x
  const dy = tip.y - prev.y
  const len = Math.hypot(dx, dy) || 1
  return { x: tip.x + (dx / len) * RAY_LENGTH, y: tip.y + (dy / len) * RAY_LENGTH }
}

function HandChannels({ selected, onSelect }: { selected: Sword; onSelect: (s: Sword) => void }) {
  const tip = pointIn(selected.pointId, 'hand')
  const ray = rayEnd(selected)
  // traced from the fingertip back up the arm (§5.3 "自指尖逆流沿手臂向上")
  const trace = smoothPath([...handPoints(selected)].reverse())

  return (
    <svg className="hand-figure" viewBox="80 6 214 538" role="img" aria-hidden="true">
      <defs>
        <filter id="lm-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <HandFigure />
      {SWORDS.map((s) => (
        <path
          key={s.id}
          className={`lm-channel${s.isYang ? ' lm-channel--yang' : ''}`}
          d={smoothPath(handPoints(s))}
        />
      ))}
      <g key={selected.id} style={{ color: selected.color }} filter="url(#lm-glow)">
        <path className={`lm-trace${selected.isYang ? ' lm-trace--yang' : ''}`} d={trace} pathLength={1} />
        <line className="lm-ray" x1={tip.x} y1={tip.y} x2={ray.x} y2={ray.y} />
      </g>
      {SWORDS.map((s) => {
        const p = pointIn(s.pointId, 'hand')
        const isOn = s.id === selected.id
        return (
          <circle
            key={`tip-${s.id}`}
            className={isOn ? 'lm-tip lm-tip--on' : 'lm-tip'}
            style={{ color: s.color }}
            cx={p.x}
            cy={p.y}
            r={isOn ? 5 : 3.6}
            onClick={() => onSelect(s)}
          />
        )
      })}
    </svg>
  )
}

export function LiuMai({ initialId, onBack, onPractice }: LiuMaiProps) {
  const { t, pick } = useI18n()
  const [sword, setSword] = useState<Sword>(() => findSword(initialId))
  const point = getAcupoint(sword.pointId)

  return (
    <main className="page liumai">
      <ScreenHeader title={t('lm.title')} onBack={onBack} />
      <p className="learn__intro">{t('lm.intro')}</p>

      <div className="liumai__stage">
        <HandChannels selected={sword} onSelect={setSword} />
        <p className="liumai__legend muted small">{t('lm.legend')}</p>
      </div>

      <div className="sword-chips" role="group" aria-label={t('lm.pick')}>
        {SWORDS.map((s) => (
          <button
            key={s.id}
            type="button"
            className="sword-chip"
            style={{ '--sword': s.color } as CSSProperties}
            aria-pressed={s.id === sword.id}
            onClick={() => setSword(s)}
          >
            <span className="sword-chip__name">{pick(s.name)}</span>
            <span className="sword-chip__finger">{pick(s.finger)}</span>
          </button>
        ))}
      </div>

      <section className="sword-card" style={{ '--sword': sword.color } as CSSProperties} aria-live="polite">
        <h2>{pick(sword.name)}</h2>
        <dl>
          <dt>{t('lm.meridian')}</dt>
          <dd>
            {pick(sword.meridian)}
            <span className="muted small"> · {t(sword.isYang ? 'lm.yang' : 'lm.yin')}</span>
          </dd>
          <dt>{t('lm.point')}</dt>
          <dd>
            {pick(point.name)} ({point.code}){point.location && <span className="muted small"> · {pick(point.location)}</span>}
          </dd>
          <dt>{t('lm.nerve')}</dt>
          <dd>{pick(sword.nerve)}</dd>
          <dt>{t('lm.effect')}</dt>
          <dd>{pick(sword.effect)}</dd>
        </dl>
        <button type="button" className="btn btn--primary" onClick={() => onPractice(swordRoutineId(sword))}>
          {t('lm.practice')}
        </button>
        <p className="muted small">{t('lm.practice.hint')}</p>
      </section>

      <p className="muted small liumai__note">{t('lm.note')}</p>
    </main>
  )
}
