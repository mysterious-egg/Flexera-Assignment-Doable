import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import StudentSetup from './pages/StudentSetup'
import Assessment from './pages/Assessment'
import AssessmentResult from './pages/AssessmentResult'
import DEODashboard from './pages/DEODashboard'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        {/* <Route path="/assessment" element={<StudentSetup />} /> */}
        <Route path="/assessment" element={<Assessment />} />
        <Route path="/assessment/result" element={<AssessmentResult />} />
        <Route path="/deo-dashboard" element={<DEODashboard />} />
      </Routes>
    </BrowserRouter>
  )
}
