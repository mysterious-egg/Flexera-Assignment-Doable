import { useNavigate } from 'react-router-dom'
import { ClipboardList, BarChart3, Zap } from 'lucide-react'

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex flex-col items-center justify-center px-4">
      {/* Logo / Brand */}
      <div className="mb-4 flex items-center gap-3">
        <div className="bg-blue-500 rounded-xl p-3 shadow-lg shadow-blue-500/30">
          <Zap className="text-white" size={32} />
        </div>
      </div>

      <h1 className="text-7xl font-black text-white tracking-tight mb-3">
        DOABLE
      </h1>
      <p className="text-blue-300 text-lg text-center max-w-md mb-12 leading-relaxed">
        Adaptive assessments that give District Education Officers real-time learning signals — not just annual snapshots.
      </p>

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
        <button
          id="btn-take-assessment"
          onClick={() => navigate('/assessment/setup')}
          className="flex-1 flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-400 active:scale-95 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg shadow-blue-500/30 transition-all duration-150 cursor-pointer"
        >
          <ClipboardList size={20} />
          Take Assessment
        </button>

        <button
          id="btn-deo-dashboard"
          onClick={() => navigate('/deo-dashboard')}
          className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 active:scale-95 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg transition-all duration-150 cursor-pointer"
        >
          <BarChart3 size={20} />
          DEO Command Center
        </button>
      </div>
    </div>
  )
}
