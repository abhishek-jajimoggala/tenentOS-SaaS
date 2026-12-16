import { Routes, Route, Navigate } from 'react-router-dom';
import TenantHeader from './components/TenantHeader';
import AdminLogin from './pages/AdminLogin';
import EmployeeLogin from './pages/EmployeeLogin';
import EmployeeRegister from './pages/EmployeeRegister';
import ForgotPassword from './pages/ForgotPassword';
import OTPVerification from './pages/OTPVerification';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <main style={{ maxWidth: 360, margin: '40px auto' }}>
      <TenantHeader />
      <Routes>
        <Route path="/login" element={<EmployeeLogin />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/register" element={<EmployeeRegister />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<OTPVerification />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </main>
  );
}
