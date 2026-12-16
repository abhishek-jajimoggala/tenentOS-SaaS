import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { api } from '../services/api';

export default function OTPVerification() {
  const navigate = useNavigate();
  const email = useLocation().state?.email;
  if (!email) return <Navigate to="/forgot-password" />;

  return (
    <AuthForm
      title="Enter OTP"
      button="Verify"
      fields={[['otp', 'text', 'OTP']]}
      onSubmit={async ({ otp }) => {
        const { resetToken } = await api('/auth/verify-otp', { email, otp });
        navigate('/reset-password', { state: { resetToken } });
      }}
    />
  );
}