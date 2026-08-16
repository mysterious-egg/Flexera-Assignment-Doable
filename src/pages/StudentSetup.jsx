import { useNavigate } from 'react-router-dom'
import { UserCircle, ArrowLeft } from 'lucide-react'

export default function StudentSetup() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex flex-col items-center justify-center px-4">
      <div className="bg-slate-800/60 border border-slate-700 rounded-3xl p-10 max-w-md w-full text-center shadow-2xl">
        <div className="flex justify-center mb-4">
          <div className="bg-blue-500/20 rounded-full p-4">
            <UserCircle className="text-blue-400" size={40} />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Student Setup</h1>
        <p className="text-slate-400 mb-8">
          Placeholder — student details form will go here.
        </p>
        <div className="flex flex-col gap-3">
          <button
            id="btn-setup-back"
            onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} /> Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}
