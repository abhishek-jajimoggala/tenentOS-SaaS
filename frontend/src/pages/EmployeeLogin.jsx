import { Link, useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { api } from '../services/api';

export default function EmployeeLogin() {
  const navigate = useNavigate();
  return (
    <>
      <AuthForm
        title="Employee Login"
        button="Log in"
        fields={[['email', 'email', 'Email'], ['password', 'password', 'Password']]}
        onSubmit={async (values) => {
          const { token } = await api('/auth/login', values);
          sessionStorage.setItem('token', token);
          navigate('/dashboard');
        }}
      />
      <Link to="/register">Register</Link> | <Link to="/forgot-password">Forgot password?</Link> | <Link to="/admin">Admin</Link>
    </>
  );
}