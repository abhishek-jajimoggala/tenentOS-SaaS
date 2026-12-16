import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { api } from '../services/api';

export default function ResetPassword() {
  const navigate = useNavigate();
  const resetToken = useLocation().state?.resetToken;
  if (!resetToken) return <Navigate to="/forgot-password" />;

  return (
    <AuthForm
      title="New password"
      button="Save password"
      fields={[['password', 'password', 'New password']]}
      onSubmit={async ({ password }) => {
        await api('/auth/reset-password', { resetToken, password });
        navigate('/login');
      }}
    />
  );
}