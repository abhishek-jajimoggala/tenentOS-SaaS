import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/users').then(setUsers).catch((e) => setError(e.message));
  }, []);

  function logout() {
    sessionStorage.removeItem('token');
    navigate('/login');
  }

  return (
    <>
      <button onClick={logout}>Log out</button>
      {error && <p>{error}</p>}
      <ul>{users.map((u) => <li key={u._id}>{u.email} ({u.role})</li>)}</ul>
    </>
  );
}