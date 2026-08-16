import { useState, useMemo } from 'react'
import {
  BookOpen,
  Calculator,
  TrendingUp,
  TrendingDown,
  Minus,
  Info,
} from 'lucide-react'
import {
  getDashboardSummary,
  getFoundationalData,
  getYearOnYearChange,
} from '../utils/aserData'

// ── Constants ──────────────────────────────────────────────────────────────

const GRADES   = ['Std III', 'Std V', 'Std VIII']
const SUBJECTS = ['Reading', 'Arithmetic']

/** Arithmetic uses two different indicators depending on grade. */
function getIndicatorLabel(subject, grade) {
  if (subject === 'Reading') return 'Can read Std II level text'
  return grade === 'Std III' ? 'Can do at least subtraction' : 'Can do division'
}

function getSubjectKey(subject) {
  return subject === 'Reading' ? 'reading' : 'arithmetic'
}

function getGradeKey(grade) {
  if (grade === 'Std III') return 'stdIII'
  if (grade === 'Std V')   return 'stdV'
  return 'stdVIII'
}

// ── Primitive components ───────────────────────────────────────────────────

function FilterButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
        active
          ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
          : 'bg-slate-700/50 border-slate-600 text-slate-400 hover:text-white hover:border-slate-500'
      }`}
    >
      {children}
    </button>
  )
}

function KPICard({ label, value, unit = '%', sub, trend }) {
  const trendEl =
    trend == null ? null : trend > 0 ? (
      <TrendingUp size={12} className="text-green-400 flex-shrink-0" />
    ) : trend < 0 ? (
      <TrendingDown size={12} className="text-red-400 flex-shrink-0" />
    ) : (
      <Minus size={12} className="text-slate-400 flex-shrink-0" />
    )

  const trendColor =
    trend == null ? 'text-slate-500'
    : trend > 0   ? 'text-green-400'
    : trend < 0   ? 'text-red-400'
    : 'text-slate-400'

  return (
    <div className="bg-slate-900/50 border border-slate-700/60 rounded-2xl p-4">
      <p className="text-slate-500 text-xs mb-2 leading-snug">{label}</p>
      <p className="text-white text-2xl font-bold">
        {value != null ? value : '—'}
        {value != null && <span className="text-slate-400 text-sm font-normal ml-1">{unit}</span>}
      </p>
      {sub && (
        <div className={`flex items-center gap-1 mt-1 ${trendColor}`}>
          {trendEl}
          <span className="text-xs">{sub}</span>
        </div>
      )}
    </div>
  )
}

/**
 * A simple horizontal bar chart row.
 * `max` is the scale ceiling (default 100 for percentages).
 */
function BarRow({ label, value, colorClass, max = 100, dimLabel }) {
  const pct = value != null && max > 0 ? Math.min((value / max) * 100, 100) : 0
  return (
    <div className="flex items-center gap-2 py-1">
      <div className="w-36 flex-shrink-0 text-right">
        <span className="text-slate-300 text-xs leading-tight">{label}</span>
        {dimLabel && (
          <span className="block text-slate-600 text-[10px]">{dimLabel}</span>
        )}
      </div>
      <div className="flex-1 h-2.5 bg-slate-700/60 rounded-full overflow-hidden">
        <div
          className={`h-2.5 rounded-full ${colorClass} transition-all duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-12 text-right text-slate-300 text-xs font-semibold flex-shrink-0">
        {value != null ? `${value}%` : '—'}
      </span>
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────

export default function ASERInsightsSection() {
  const [grade,   setGrade]   = useState('Std III')
  const [subject, setSubject] = useState('Reading')
  const [year,    setYear]    = useState(2024)

  // summary is computed once from actual CSV data
  const summary = useMemo(() => getDashboardSummary(), [])

  // KPI values for the selected grade + subject (both years)
  const avg2022 = summary[getSubjectKey(subject)][getGradeKey(grade)].yr2022?.average ?? null
  const avg2024 = summary[getSubjectKey(subject)][getGradeKey(grade)].yr2024?.average ?? null
  const change  =
    avg2022 != null && avg2024 != null
      ? parseFloat((avg2024 - avg2022).toFixed(1))
      : null

  // State-level rows for selected grade + subject + year
  const stateRows = useMemo(
    () =>
      getFoundationalData({ year, grade, subject })
        .filter((r) => r.percentage != null)
        .sort((a, b) => b.percentage - a.percentage),
    [year, grade, subject]
  )

  // Year-on-year change for selected grade + subject
  const yoyRows = useMemo(
    () =>
      getYearOnYearChange(grade, subject).sort(
        (a, b) => (b.change ?? -Infinity) - (a.change ?? -Infinity)
      ),
    [grade, subject]
  )

  // Grade progression: national averages Std III → V → VIII for both years
  const gradeProgression = useMemo(
    () =>
      GRADES.map((g) => {
        const sk = getSubjectKey(subject)
        const gk = getGradeKey(g)
        return {
          grade: g,
          yr2022: summary[sk][gk].yr2022?.average ?? null,
          yr2024: summary[sk][gk].yr2024?.average ?? null,
        }
      }),
    [subject, summary]
  )

  const statesImproved = yoyRows.filter((r) => (r.change ?? 0) > 0).length
  const indicator      = getIndicatorLabel(subject, grade)

  // Scale ceiling for YoY change bars (dynamic based on max absolute change)
  const maxAbsChange = Math.max(...yoyRows.map((r) => Math.abs(r.change ?? 0)), 1)

  // Subject-specific bar colours
  const barColor = subject === 'Reading' ? 'bg-amber-500' : 'bg-orange-500'

  return (
    <section
      id="deo-historical"
      className="bg-slate-800/40 border border-amber-500/20 rounded-3xl p-6 sm:p-8"
    >
      {/* ── Header ── */}
      <div className="mb-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-amber-500/15 text-amber-400 border-amber-500/30 mb-3">
          <BookOpen size={12} />
          Historical Data
        </span>
        <h2 className="text-white text-xl font-bold">Historical ASER Insights</h2>
        <p className="text-slate-400 text-sm mt-1">
          Understanding long-term foundational learning trends across Indian states.
        </p>
      </div>

      {/* ── Note ── */}
      <div className="flex items-start gap-2 bg-amber-500/5 border border-amber-500/15 rounded-xl p-3 mb-6 text-xs text-amber-400/80 leading-relaxed">
        <Info size={13} className="flex-shrink-0 mt-0.5" />
        <span>
          All values are official ASER indicators from survey data covering rural India (government &amp; private schools).
          Available reporting periods: <strong>2022</strong> and <strong>2024</strong>.
          Indicator for current view:{' '}
          <em>"{indicator}"</em>.
          {subject === 'Arithmetic' && grade !== 'Std III' && (
            <> Note: the arithmetic indicator differs between grades (subtraction for Std III; division for Std V &amp; VIII).</>
          )}
        </span>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-wrap gap-5 mb-6">
        <div>
          <p className="text-slate-500 text-xs font-medium mb-1.5">Grade</p>
          <div className="flex gap-1.5">
            {GRADES.map((g) => (
              <FilterButton key={g} active={grade === g} onClick={() => setGrade(g)}>
                {g}
              </FilterButton>
            ))}
          </div>
        </div>

        <div>
          <p className="text-slate-500 text-xs font-medium mb-1.5">Subject</p>
          <div className="flex gap-1.5">
            {SUBJECTS.map((s) => (
              <FilterButton key={s} active={subject === s} onClick={() => setSubject(s)}>
                {s === 'Reading' ? (
                  <span className="flex items-center gap-1">
                    <BookOpen size={11} /> Reading
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <Calculator size={11} /> Arithmetic
                  </span>
                )}
              </FilterButton>
            ))}
          </div>
        </div>

        <div>
          <p className="text-slate-500 text-xs font-medium mb-1.5">Year (state view)</p>
          <div className="flex gap-1.5">
            {[2022, 2024].map((y) => (
              <FilterButton key={y} active={year === y} onClick={() => setYear(y)}>
                {y}
              </FilterButton>
            ))}
          </div>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <KPICard
          label={`${grade} ${subject} — National Avg (2024)`}
          value={avg2024}
          sub="latest survey round"
        />
        <KPICard
          label={`${grade} ${subject} — National Avg (2022)`}
          value={avg2022}
          sub="prior survey round"
        />
        <KPICard
          label="Change 2022 → 2024"
          value={change != null ? (change > 0 ? `+${change}` : `${change}`) : null}
          unit="pp"
          sub={change == null ? '—' : change > 0 ? 'improvement' : change < 0 ? 'decline' : 'no change'}
          trend={change}
        />
        <KPICard
          label={`States improved — ${grade} ${subject}`}
          value={statesImproved}
          unit={`/ ${yoyRows.length} states`}
          sub="between 2022 and 2024"
        />
      </div>

      {/* ── Viz 1: Grade Progression ── */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 mb-4">
        <h3 className="text-white text-sm font-semibold mb-0.5">
          Grade Progression — {subject} National Averages
        </h3>
        <p className="text-slate-500 text-xs mb-5">
          Mean % across all states, showing how performance grows from Std III → Std V → Std VIII.
          Both 2022 and 2024 shown for comparison.
        </p>

        {gradeProgression.map(({ grade: g, yr2022, yr2024 }) => (
          <div key={g} className="mb-4 last:mb-0">
            <p className="text-slate-400 text-xs font-semibold mb-1">{g}</p>
            <BarRow label="2022" value={yr2022} colorClass="bg-amber-700/80" />
            <BarRow label="2024" value={yr2024} colorClass="bg-amber-400" />
          </div>
        ))}
      </div>

      {/* ── Viz 2: State Breakdown ── */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5 mb-4">
        <h3 className="text-white text-sm font-semibold mb-0.5">
          State-Level Breakdown — {grade} {subject} ({year})
        </h3>
        <p className="text-slate-500 text-xs mb-4">
          % of students who {indicator.toLowerCase()}, sorted highest to lowest.
          {stateRows.length > 0 && ` ${stateRows.length} states with data.`}
        </p>

        {stateRows.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-6">
            No data available for this selection.
          </p>
        ) : (
          <div className="max-h-[520px] overflow-y-auto space-y-0.5 pr-1">
            {stateRows.map(({ state, percentage }, idx) => (
              <BarRow
                key={state}
                label={state}
                dimLabel={`#${idx + 1}`}
                value={percentage}
                colorClass={barColor}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Viz 3: Year-on-Year Change ── */}
      <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-5">
        <h3 className="text-white text-sm font-semibold mb-0.5">
          Year-on-Year Change by State — {grade} {subject} (2022 → 2024)
        </h3>
        <p className="text-slate-500 text-xs mb-4">
          Percentage-point change per state. Positive (green) = improvement; negative (red) = decline.
          Sorted by largest improvement first.
        </p>

        {yoyRows.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-6">
            No data available for this selection.
          </p>
        ) : (
          <div className="max-h-[480px] overflow-y-auto space-y-0.5 pr-1">
            {yoyRows.map(({ state, pct2022, pct2024, change: c }) => {
              const isPos = c != null && c > 0
              const isNeg = c != null && c < 0
              const abs   = Math.abs(c ?? 0)
              const barPct = maxAbsChange > 0 ? Math.min((abs / maxAbsChange) * 100, 100) : 0
              const changeColor = isPos ? 'text-green-400' : isNeg ? 'text-red-400' : 'text-slate-400'
              const barFill     = isPos ? 'bg-green-500'  : isNeg ? 'bg-red-500'  : 'bg-slate-500'
              return (
                <div key={state} className="flex items-center gap-2 py-1">
                  <span className="w-36 flex-shrink-0 text-right text-xs text-slate-300">
                    {state}
                  </span>
                  <div className="flex-1 h-2.5 bg-slate-700/60 rounded-full overflow-hidden">
                    <div
                      className={`h-2.5 rounded-full ${barFill} transition-all duration-300`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <span className={`w-16 text-right text-xs font-semibold flex-shrink-0 ${changeColor}`}>
                    {c != null ? (c > 0 ? `+${c}` : `${c}`) : '—'} pp
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
