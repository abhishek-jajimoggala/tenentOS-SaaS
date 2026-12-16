import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { api } from '../services/api';

export default function ForgotPassword() {
  const navigate = useNavigate();
  return (
    <AuthForm
      title="Forgot password"
      button="Send OTP"
      fields={[['email', 'email', 'Email']]}
      onSubmit={async ({ email }) => {
        await api('/auth/forgot-password', { email });
        navigate('/verify-otp', { state: { email } });
      }}
    />
  );
}