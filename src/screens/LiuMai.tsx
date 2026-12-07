import { useState, type CSSProperties } from 'react'
import { FIGURE_VIEWBOX, placeLabel, shortName } from '../components/figureLabels'
import { ArmFigure } from '../components/figures/ArmFigure'
import { ScreenHeader } from '../components/ScreenHeader'
import { getAcupoint, pointIn } from '../data/acupoints'
import { armPath, findSword, fromFingertip, swordRoutineId, SWORDS, type Sword } from '../data/liumai'
import { smoothPath, type Point } from '../engine/geometry'
import { useI18n } from '../i18n/I18nProvider'

const RAY_LENGTH = 46

interface LiuMaiProps {
  /** Opens the table of all pathways and key points. */
  onAtlas?: () => void
  /** Sword to show first (from the URL); unknown ids show 少商. */
  initialId?: string
  onBack: () => void
  onPractice: (routineId: string) => void
}

const at = (ids: readonly string[]): Point[] => ids.map((id) => pointIn(id, 'arm'))

/** A beam leaving the fingertip in the direction the arm path arrives. */
function rayEnd(sword: Sword): Point {
  const pts = at(armPath(sword))
  const tip = pts[pts.length - 1]
  const prev = pts[pts.length - 2]
  const dx = tip.x - prev.x
  const dy = tip.y - prev.y
  const len = Math.hypot(dx, dy) || 1
  return { x: tip.x + (dx / len) * RAY_LENGTH, y: tip.y + (dy / len) * RAY_LENGTH }
}

function ChannelFigure({ selected, onSelect }: { selected: Sword; onSelect: (s: Sword) => void }) {
  const { pick } = useI18n()
  const tip = pointIn(selected.pointId, 'arm')
  const ray = rayEnd(selected)

  return (
    <svg className="arm-figure" viewBox={FIGURE_VIEWBOX.arm} role="img" aria-hidden="true">
      <defs>
        <filter id="lm-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ArmFigure />
      {SWORDS.map((s) => (
        <path
          key={s.id}
          className={`lm-channel${s.isYang ? ' lm-channel--yang' : ''}`}
          d={smoothPath(at(s.pathway))}
        />
      ))}
      {/* traced from the fingertip back along the whole route (§5.3 "自指尖逆流沿手臂向上") */}
      <g key={selected.id} style={{ color: selected.color }} filter="url(#lm-glow)">
        <path
          className={`lm-trace${selected.isYang ? ' lm-trace--yang' : ''}`}
          d={smoothPath(at(fromFingertip(selected)))}
          pathLength={1}
        />
        <line className="lm-ray" x1={tip.x} y1={tip.y} x2={ray.x} y2={ray.y} />
      </g>
      <g key={`k-${selected.id}`} className="lm-keypoints" style={{ color: selected.color }}>
        {selected.keyPoints.map((id) => {
          const p = pointIn(id, 'arm')
          const { dx, dy, anchor } = placeLabel(id, 'arm')
          return (
            <g key={id}>
              <circle className="lm-key" cx={p.x} cy={p.y} r="2.6" />
              <text className="acupoint-label" x={p.x + dx} y={p.y + dy} textAnchor={anchor}>
                {shortName(pick(getAcupoint(id).name))}
              </text>
            </g>
          )
        })}
      </g>
      {SWORDS.map((s) => {
        const p = pointIn(s.pointId, 'arm')
        const isOn = s.id === selected.id
        return (
          <circle
            key={`tip-${s.id}`}
            className={isOn ? 'lm-tip lm-tip--on' : 'lm-tip'}
            style={{ color: s.color }}
            cx={p.x}
            cy={p.y}
            r={isOn ? 4.6 : 3.4}
            onClick={() => onSelect(s)}
          />
        )
      })}
    </svg>
  )
}

export function LiuMai({ initialId, onAtlas, onBack, onPractice }: LiuMaiProps) {
  const { t, pick } = useI18n()
  const [sword, setSword] = useState<Sword>(() => findSword(initialId))
  const point = getAcupoint(sword.pointId)

  return (
    <main className="page liumai">
      <ScreenHeader title={t('lm.title')} onBack={onBack} />
      <p className="learn__intro">{t('lm.intro')}</p>

      <div className="liumai__stage">
        <ChannelFigure selected={sword} onSelect={setSword} />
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
            {pick(point.name)} ({point.code})
          </dd>
          <dt>{t('lm.nerve')}</dt>
          <dd>{pick(sword.nerve)}</dd>
          <dt>{t('lm.effect')}</dt>
          <dd>{pick(sword.effect)}</dd>
        </dl>
        <h3>{t('lm.route')}</h3>
        <p className="sword-card__route">{pick(sword.route)}</p>
        <h3>{t('lm.keyPoints')}</h3>
        <ol className="key-points">
          {sword.keyPoints.map((id) => {
            const p = getAcupoint(id)
            return (
              <li key={id}>
                <strong>{shortName(pick(p.name))}</strong> <span className="key-points__code">{p.code}</span>
                {p.effect && <span className="key-points__effect">{pick(p.effect)}</span>}
              </li>
            )
          })}
        </ol>
        <button type="button" className="btn btn--primary" onClick={() => onPractice(swordRoutineId(sword))}>
          {t('lm.practice')}
        </button>
        <p className="muted small">{t('lm.practice.hint')}</p>
      </section>

      {onAtlas && (
        <button type="button" className="link-button liumai__atlas" onClick={onAtlas}>
          {t('nav.atlas')} →
        </button>
      )}
      <p className="muted small liumai__note">{t('lm.note')}</p>
    </main>
  )
}
