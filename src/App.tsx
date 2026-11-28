import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Sites from './pages/Sites'
import Materials from './pages/Materials'
import Attendance from './pages/Attendance'
import Report from './pages/Reports'
import Settings from './pages/Settings'
import Supervisors from './pages/Supervisors'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
         <Route path="/register" element={<Register />} />
         <Route path="/dashboard" element={<Dashboard />} />
         <Route path="/sites" element={<Sites />} />
         <Route path="/materials" element={<Materials />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/reports" element={<Report/>}/>
        <Route path="/settings" element={<Settings/>}/>
        <Route path="/supervisors" element={<Supervisors/>}/>

      </Routes>
    </BrowserRouter>
  )
}

export default App