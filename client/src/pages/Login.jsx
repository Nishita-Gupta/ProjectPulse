import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const inputClass =
    'w-full border border-border rounded-lg p-2.5 text-sm mb-4 focus:outline-none focus:ring-1 focus:ring-brand';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-surface p-8 rounded-2xl shadow-sm border border-border w-full max-w-sm"
      >
        <div className="eyebrow">Welcome back</div>
        <h1 className="font-display text-2xl font-semibold tracking-tight mb-1">
          Log in to Project<span className="text-brand">Pulse</span>
        </h1>
        <p className="text-text-secondary text-sm mb-6">
          Track your team's progress, one task at a time.
        </p>

        {error && (
          <p className="bg-red-50 text-red-700 text-sm p-2.5 rounded-lg mb-4">
            {error}
          </p>
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
          required
        />

        <Button type="submit" disabled={submitting} className="w-full mb-4">
          {submitting ? 'Logging in...' : 'Log In'}
        </Button>

        <p className="text-sm text-center text-text-secondary">
          Don't have an account?{' '}
          <Link to="/signup" className="text-brand hover:underline font-medium">
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;