import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart2,
  Zap,
  AlertTriangle,
  BookOpen,
  TrendingDown,
  Activity,
  Clock,
  Info,
} from 'lucide-react'
import ASERInsightsSection from '../components/ASERInsightsSection'
// ── Small reusable primitives ──────────────────────────────────────────────

function SectionLabel({ children, variant = 'default' }) {
  const styles = {
    default: 'bg-slate-700/60 text-slate-400 border-slate-600',
    live: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    historical: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[variant]}`}
    >
      {children}
    </span>
  )
}

function SectionHeader({ label, labelVariant, icon: Icon, title, subtitle }) {
  return (
    <div className="mb-6">
      <SectionLabel variant={labelVariant}>
        {Icon && <Icon size={12} />}
        {label}
      </SectionLabel>
      <h2 className="text-white text-xl font-bold mt-3 mb-1">{title}</h2>
      <p className="text-slate-400 text-sm leading-relaxed">{subtitle}</p>
    </div>
  )
}

function EmptyStateCard({ icon: Icon, message, subMessage }) {
  return (
    <div className="border border-dashed border-slate-600 rounded-2xl p-10 flex flex-col items-center justify-center gap-3 text-center bg-slate-800/30">
      {Icon && <Icon className="text-slate-600" size={36} />}
      <p className="text-slate-400 font-medium">{message}</p>
      {subMessage && (
        <p className="text-slate-600 text-sm max-w-sm">{subMessage}</p>
      )}
    </div>
  )
}

function DividerCard() {
  return (
    <div className="relative my-2">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-slate-700" />
      </div>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function DEODashboard() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">

      {/* ── Top nav bar ── */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            id="btn-deo-back-home"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm cursor-pointer"
          >
            <ArrowLeft size={15} />
            Home
          </button>
          <div className="flex items-center gap-2">
            <div className="bg-blue-500 rounded-lg p-1.5">
              <Zap className="text-white" size={14} />
            </div>
            <span className="text-white font-bold text-sm tracking-tight">DOABLE</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-12">

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 1 — HEADER
        ══════════════════════════════════════════════════════════════════ */}
        {/* ══════════════════════════════════════════════════════════════════
    SECTION 2 — HISTORICAL ASER INSIGHTS
══════════════════════════════════════════════════════════════════ */}
        <ASERInsightsSection />

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 2 — HISTORICAL ASER INSIGHTS
        ══════════════════════════════════════════════════════════════════ */}
        {/* ══════════════════════════════════════════════════════════════════
            SECTION 3 — THE DATA GAP / TRANSITION
        ══════════════════════════════════════════════════════════════════ */}
        <section id="deo-transition">
          <div className="relative">
            {/* Vertical connector line */}
            <div className="hidden sm:block absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-amber-500/20 via-slate-600 to-blue-500/30" />

            <div className="flex flex-col gap-4 sm:pl-16">
              {/* Gap card */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 flex items-start gap-4">
                <div className="hidden sm:flex absolute -left-0 w-12 h-12 rounded-full bg-slate-800 border border-slate-600 items-center justify-center flex-shrink-0">
                  <TrendingDown size={18} className="text-slate-400" />
                </div>
                <TrendingDown size={20} className="text-slate-400 sm:hidden flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-slate-300 font-semibold mb-1">The Data Gap</p>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    Historical data shows where learning gaps exist, but it cannot
                    always tell us what is happening right now. Annual surveys capture
                    a snapshot — not a live signal.
                  </p>
                </div>
              </div>

              {/* Arrow / transition indicator */}
              <div className="flex items-center gap-3 px-2">
                <div className="flex-1 border-t border-dashed border-blue-500/30" />
                <span className="text-blue-400 text-xs font-semibold tracking-widest uppercase">
                  DOABLE bridges this gap
                </span>
                <div className="flex-1 border-t border-dashed border-blue-500/30" />
              </div>

              {/* Solution card */}
              <div className="bg-blue-500/10 border border-blue-500/25 rounded-2xl p-6 flex items-start gap-4">
                <Zap size={20} className="text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-blue-300 font-semibold mb-1">The DOABLE Approach</p>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    DOABLE uses short adaptive assessments to demonstrate how more
                    frequent school-level learning signals could support faster
                    identification of at-risk students and more timely intervention.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 4 — DOABLE LIVE ASSESSMENT SIGNALS
        ══════════════════════════════════════════════════════════════════ */}
        <section
          id="deo-live-signals"
          className="bg-slate-800/40 border border-blue-500/20 rounded-3xl p-6 sm:p-8"
        >
          <SectionHeader
            label="Live Signals · Illustrative"
            labelVariant="live"
            icon={Activity}
            title="DOABLE Live Assessment Signals"
            subtitle="Illustrative school-level signals generated from the DOABLE assessment model."
          />

          {/* Summary stat placeholders */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Schools Assessed', icon: BookOpen },
              { label: 'Students Assessed', icon: Activity },
              { label: 'Avg. Reading Level', icon: BarChart2 },
              { label: 'Avg. Arithmetic Level', icon: BarChart2 },
            ].map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="bg-slate-800/60 border border-blue-500/15 rounded-2xl p-4 flex flex-col items-center gap-2 text-center"
              >
                <Icon className="text-blue-500/40" size={20} />
                <span className="text-slate-600 text-2xl font-bold">—</span>
                <span className="text-slate-500 text-xs">{label}</span>
              </div>
            ))}
          </div>

          <EmptyStateCard
            icon={Activity}
            message="No school-level assessment data yet."
            subMessage="Once students complete assessments, aggregated school-level signals will appear here."
          />
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 5 — PRIORITY ACTION QUEUE
        ══════════════════════════════════════════════════════════════════ */}
        <section
          id="deo-priority-queue"
          className="bg-slate-800/40 border border-slate-700 rounded-3xl p-6 sm:p-8 mb-4"
        >
          <SectionHeader
            label="Action Queue"
            labelVariant="default"
            icon={AlertTriangle}
            title="Priority Action Queue"
            subtitle="Schools requiring the most immediate attention based on current assessment signals."
          />

          <EmptyStateCard
            icon={Clock}
            message="Priority queue is empty."
            subMessage="Schools will appear here ranked by urgency once assessment signals are available."
          />
        </section>

      </main>
    </div>
  )
}
