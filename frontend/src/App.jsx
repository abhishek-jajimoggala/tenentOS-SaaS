
import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom'

import Home from './components/Home'
import './App.css'
import './css/AuthBackground.css'
import EmployeeLogin from './components/EmployeeLogin'
import EmployeeRegister from './components/EmployeeRegister'
import EmployeeOTP from './components/EmployeeOTP'
import EmployeeCompleteProfile from './components/EmployeeCompleteProfile'
import EmployeeDashboard from './components/EmployeeDashboard'
import EmployeeForgotPassword from './components/EmployeeForgotPassword'
import AdminForgotPassword from './components/AdminForgotPassword'
import SuperAdminLogin from './components/SuperAdminLogin'
import SuperAdminDashboard from './components/SuperAdminDashboard'
import EmployeeProfile from './components/EmployeeProfile'
import AdminLogin from './components/AdminLogin'
import AdminRegister from './components/AdminRegister'
import AdminDashboard from './components/AdminDashboard'

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />

        {/* Employee Routes */}
        <Route path="/employee-login" element={<EmployeeLogin />} />
        <Route path="/employee-register" element={<EmployeeRegister />} />
        <Route path="/employee-otp" element={<EmployeeOTP />} />
        <Route path="/employee-complete-profile" element={<EmployeeCompleteProfile />} />
        <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
        <Route path="/forgot-password" element={<EmployeeForgotPassword />} />
        <Route
  path="/employee-profile"
  element={<EmployeeProfile />}
/>
        <Route path="/admin-forgot-password"element={<AdminForgotPassword />}/>
        {/* Company Admin Routes */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-register" element={<AdminRegister />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />

        {/* Super Admin Routes */}
        <Route path="/super-admin-login" element={<SuperAdminLogin />} />
        <Route path="/super-admin-dashboard" element={<SuperAdminDashboard />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App
