import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { api } from '../services/api';

export default function EmployeeRegister() {
  const navigate = useNavigate();
  return (
    <AuthForm
      title="Register"
      button="Create account"
      fields={[['name', 'text', 'Name'], ['email', 'email', 'Email'], ['password', 'password', 'Password']]}
      onSubmit={async (values) => {
        await api('/auth/register', values);
        navigate('/login');
      }}
    />
  );
}