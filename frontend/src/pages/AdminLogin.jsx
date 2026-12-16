import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { api } from '../services/api';

export default function AdminLogin() {
  const navigate = useNavigate();
  return (
    <AuthForm
      title="Admin Login"
      button="Log in"
      fields={[['email', 'email', 'Email'], ['password', 'password', 'Password']]}
      onSubmit={async (values) => {
        const { token } = await api('/auth/login', values);
        sessionStorage.setItem('token', token);
        navigate('/dashboard');
      }}
    />
  );
}