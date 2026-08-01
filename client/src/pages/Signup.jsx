import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { signup, googleLogin } = useAuth();
  const navigate = useNavigate();

  const inputClass =
    'w-full border border-border rounded-lg p-2.5 text-sm mb-4 focus:outline-none focus:ring-1 focus:ring-brand';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signup(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    try {
      await googleLogin(credentialResponse.credential);
      navigate('/dashboard');
    } catch (err) {
      setError('Google login failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <Link to="/dashboard" className="font-display text-2xl font-semibold tracking-tight">
            Project<span className="text-brand">Pulse</span>
          </Link>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-surface p-8 rounded-2xl shadow-sm border border-border"
        >
          <div className="eyebrow">Get started</div>
          <h1 className="font-display text-2xl font-semibold tracking-tight mb-6">
            Create your account
          </h1>

          {error && (
            <p className="bg-red-50 text-red-700 text-sm p-2.5 rounded-lg mb-4">
              {error}
            </p>
          )}

          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            required
          />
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
            minLength={6}
          />

          <Button type="submit" disabled={submitting} className="w-full mb-4">
            {submitting ? 'Creating account...' : 'Sign Up'}
          </Button>

          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-text-secondary">OR</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <div className="flex justify-center mb-4">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Google login failed')}
            />
          </div>

          <p className="text-sm text-center text-text-secondary">
            Already have an account?{' '}
            <Link to="/login" className="text-brand hover:underline font-medium">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;