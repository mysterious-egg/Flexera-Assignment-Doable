import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  BookOpen,
  Calculator,
  RotateCcw,
  LayoutDashboard,
  AlertCircle,
  Target,
  TrendingUp,
} from 'lucide-react'

const STORAGE_KEY = 'doable_last_result'

function getInsight(readingLevel, arithmeticLevel) {
  if (readingLevel > arithmeticLevel) {
    return {
      comparison:
        'Your reading skills are currently stronger than your arithmetic skills.',
      focus: 'Arithmetic',
      focusSubject: 'arithmetic',
    }
  }
  if (arithmeticLevel > readingLevel) {
    return {
      comparison:
        'Your arithmetic skills are currently stronger than your reading skills.',
      focus: 'Reading',
      focusSubject: 'reading',
    }
  }
  return {
    comparison:
      'Your reading and arithmetic performance are currently balanced.',
    focus: null,
    focusSubject: null,
  }
}

// ── Sub-components ─────────────────────────────────────────────────────────

function StatCard({ label, value }) {
  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 flex flex-col items-center gap-1">
      <span className="text-2xl font-bold text-white">{value}</span>
      <span className="text-slate-400 text-sm">{label}</span>
    </div>
  )
}

function SubjectCard({ subject, level, icon: Icon, color, border, bg }) {
  return (
    <div className={`${bg} ${border} border rounded-2xl p-6 flex flex-col items-center gap-3`}>
      <Icon className={color} size={28} />
      <p className="text-slate-400 text-xs font-semibold tracking-widest uppercase">
        {subject}
      </p>
      <p className="text-white text-4xl font-black">{level}</p>
      <p className="text-slate-500 text-xs">Grade Level</p>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function AssessmentResult() {
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      setNotFound(true)
      return
    }
    try {
      setResult(JSON.parse(raw))
    } catch {
      setNotFound(true)
    }
  }, [])

  function handleRetake() {
    localStorage.removeItem(STORAGE_KEY)
    navigate('/assessment/setup')
  }

  function handleDEO() {
    navigate('/deo-dashboard')
  }

  // ── No result ────────────────────────────────────────────────────────────
  if (notFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex flex-col items-center justify-center px-4">
        <div className="bg-slate-800/60 border border-slate-700 rounded-3xl p-10 max-w-md w-full text-center shadow-2xl">
          <div className="flex justify-center mb-4">
            <div className="bg-amber-500/20 rounded-full p-4">
              <AlertCircle className="text-amber-400" size={36} />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">
            No Assessment Found
          </h1>
          <p className="text-slate-400 mb-8 leading-relaxed">
            It looks like you haven't completed an assessment yet. Start one to
            see your results here.
          </p>
          <button
            id="btn-no-result-start"
            onClick={() => navigate('/assessment/setup')}
            className="w-full bg-blue-500 hover:bg-blue-400 text-white font-semibold py-3 px-6 rounded-xl transition-colors cursor-pointer"
          >
            Start Assessment
          </button>
        </div>
      </div>
    )
  }

  // ── Loading ──────────────────────────────────────────────────────────────
  if (!result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center">
        <p className="text-slate-400">Loading results…</p>
      </div>
    )
  }

  const { readingLevel, arithmeticLevel, correctAnswers, totalQuestions, accuracy } =
    result
  const insight = getInsight(readingLevel, arithmeticLevel)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex flex-col items-center justify-start px-4 py-14">
      <div className="w-full max-w-2xl flex flex-col gap-6">

        {/* ── Header ── */}
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-green-500/20 rounded-full p-4">
              <CheckCircle2 className="text-green-400" size={40} />
            </div>
          </div>
          <p className="text-slate-500 text-xs font-semibold tracking-widest uppercase mb-2">
            DOABLE Assessment
          </p>
          <h1 className="text-3xl font-black text-white mb-3">
            Assessment Complete
          </h1>
          <p className="text-slate-400 leading-relaxed max-w-md mx-auto">
            Great work! Based on your responses, we've identified your current
            learning profile across Reading and Arithmetic.
          </p>
        </div>

        {/* ── Subject level cards ── */}
        <div className="grid grid-cols-2 gap-4">
          <SubjectCard
            subject="Reading"
            level={readingLevel}
            icon={BookOpen}
            color="text-blue-400"
            border="border-blue-500/30"
            bg="bg-blue-500/10"
          />
          <SubjectCard
            subject="Arithmetic"
            level={arithmeticLevel}
            icon={Calculator}
            color="text-violet-400"
            border="border-violet-500/30"
            bg="bg-violet-500/10"
          />
        </div>

        {/* ── Summary stats ── */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Questions Answered" value={totalQuestions} />
          <StatCard label="Correct Answers" value={correctAnswers} />
          <StatCard label="Accuracy" value={`${accuracy}%`} />
        </div>

        {/* ── Insight card ── */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-slate-300 font-semibold">
            <TrendingUp size={18} className="text-blue-400" />
            Learning Insight
          </div>
          <p className="text-slate-300 leading-relaxed">
            {insight.comparison}
          </p>

          {insight.focus && (
            <div className="flex items-start gap-3 bg-slate-700/50 border border-slate-600 rounded-xl p-4">
              <Target size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-300 text-sm font-semibold mb-0.5">
                  Recommended Focus
                </p>
                <p className="text-slate-400 text-sm">
                  Spending more time on <span className="text-white font-medium">{insight.focus}</span> will
                  help bring your skills into balance.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── Action buttons ── */}
        <div className="flex flex-col gap-3">
          <button
            id="btn-retake-assessment"
            onClick={handleRetake}
            className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-400 active:scale-[.98] text-white font-semibold py-4 rounded-2xl transition-all duration-150 cursor-pointer shadow-lg shadow-blue-500/20"
          >
            <RotateCcw size={18} />
            Retake Assessment
          </button>
          <button
            id="btn-view-deo"
            onClick={handleDEO}
            className="w-full flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 active:scale-[.98] text-white font-semibold py-4 rounded-2xl transition-all duration-150 cursor-pointer"
          >
            <LayoutDashboard size={18} />
            View DEO Command Center
          </button>
        </div>

      </div>
    </div>
  )
}
