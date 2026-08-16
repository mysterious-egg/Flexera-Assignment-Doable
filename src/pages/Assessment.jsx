import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Calculator, ChevronRight } from 'lucide-react'
import {
  createAssessment,
  getNextQuestion,
  submitAnswer,
  buildResult,
} from '../utils/adaptiveEngine'

const SUBJECT_META = {
  reading: {
    label: 'Reading',
    icon: BookOpen,
    color: 'text-blue-400',
    badgeBg: 'bg-blue-500/15 border-blue-500/30',
    selectedBorder: 'border-blue-500',
    selectedBg: 'bg-blue-500/20',
  },
  arithmetic: {
    label: 'Arithmetic',
    icon: Calculator,
    color: 'text-violet-400',
    badgeBg: 'bg-violet-500/15 border-violet-500/30',
    selectedBorder: 'border-violet-500',
    selectedBg: 'bg-violet-500/20',
  },
}

export default function Assessment() {
  const navigate = useNavigate()

  const [state, setState] = useState(null)        // assessment engine state
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [selectedOption, setSelectedOption] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Initialise on mount
  useEffect(() => {
    const fresh = createAssessment()
    const q = getNextQuestion(fresh)
    setState(fresh)
    setCurrentQuestion(q)
  }, [])

  const handleOptionSelect = useCallback(
    (option) => {
      if (isSubmitting) return
      setSelectedOption(option)
    },
    [isSubmitting]
  )

  const handleSubmit = useCallback(() => {
    if (!selectedOption || !state || !currentQuestion || isSubmitting) return

    setIsSubmitting(true)

    const newState = submitAnswer(state, currentQuestion, selectedOption)

    if (newState.isComplete) {
      // Save result and navigate
      const result = buildResult(newState)
      localStorage.setItem('doable_last_result', JSON.stringify(result))
      navigate('/assessment/result')
      return
    }

    // Load next question
    const nextQ = getNextQuestion(newState)
    setState(newState)
    setCurrentQuestion(nextQ)
    setSelectedOption(null)
    setIsSubmitting(false)
  }, [selectedOption, state, currentQuestion, isSubmitting, navigate])

  // ── Loading state ──────────────────────────────────────────────
  if (!state || !currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center">
        <p className="text-slate-400 text-lg">Loading assessment…</p>
      </div>
    )
  }

  const questionNumber = state.currentQuestionIndex + 1
  const total = state.totalQuestions
  const progressPct = ((questionNumber - 1) / total) * 100
  const subject = currentQuestion.subject
  const meta = SUBJECT_META[subject]
  const SubjectIcon = meta.icon

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl">

        {/* ── Header ── */}
        <div className="mb-8 text-center">
          <p className="text-slate-500 text-sm font-medium tracking-widest uppercase mb-1">
            DOABLE Assessment
          </p>
          <h1 className="text-white text-2xl font-bold">
            Question {questionNumber} of {total}
          </h1>
        </div>

        {/* ── Progress bar ── */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-slate-500 mb-2">
            <span>{questionNumber - 1} answered</span>
            <span>{total - (questionNumber - 1)} remaining</span>
          </div>
          <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* ── Question card ── */}
        <div className="bg-slate-800/70 border border-slate-700 rounded-3xl p-8 shadow-2xl mb-6">

          {/* Subject badge */}
          <div className="mb-6">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border ${meta.badgeBg} ${meta.color}`}
            >
              <SubjectIcon size={15} />
              {meta.label}
            </span>
          </div>

          {/* Question text */}
          <p className="text-white text-xl font-semibold leading-relaxed mb-8">
            {currentQuestion.question}
          </p>

          {/* Answer options */}
          <div className="flex flex-col gap-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === option
              return (
                <button
                  key={idx}
                  id={`option-${idx}`}
                  onClick={() => handleOptionSelect(option)}
                  disabled={isSubmitting}
                  className={`
                    w-full text-left px-5 py-4 rounded-2xl border text-base font-medium
                    transition-all duration-150 cursor-pointer
                    ${
                      isSelected
                        ? `${meta.selectedBg} ${meta.selectedBorder} text-white`
                        : 'bg-slate-700/50 border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-slate-500 hover:text-white'
                    }
                  `}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`
                        w-7 h-7 rounded-full border flex-shrink-0 flex items-center justify-center text-sm font-bold
                        ${
                          isSelected
                            ? `${meta.selectedBorder} ${meta.color}`
                            : 'border-slate-500 text-slate-500'
                        }
                      `}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {option}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* ── Submit button ── */}
        <button
          id="btn-submit-answer"
          onClick={handleSubmit}
          disabled={!selectedOption || isSubmitting}
          className={`
            w-full flex items-center justify-center gap-2
            py-4 rounded-2xl font-semibold text-base transition-all duration-150
            ${
              selectedOption && !isSubmitting
                ? 'bg-blue-500 hover:bg-blue-400 text-white cursor-pointer shadow-lg shadow-blue-500/25'
                : 'bg-slate-700 text-slate-500 cursor-not-allowed'
            }
          `}
        >
          {questionNumber === total ? 'Submit Assessment' : 'Next Question'}
          <ChevronRight size={18} />
        </button>

      </div>
    </div>
  )
}
