import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch {
      setError('Не удалось войти. Проверьте email и пароль.');
    }
  }

  return (
    <div className="login-box card">
      <h1 style={{ marginBottom: 16 }}>Вход в систему</h1>
      {error && <p style={{ color: '#b91c1c', marginBottom: 8 }}>{error}</p>}
      <form onSubmit={onSubmit}>
        <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" type="password" placeholder="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn" type="submit">Войти</button>
      </form>
    </div>
  );
}
