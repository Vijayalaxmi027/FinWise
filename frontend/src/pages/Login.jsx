
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/auth.css';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const API_URL = `${BASE_URL.replace(/\/+$/, '')}/api/auth`;

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const email = form.email.trim().toLowerCase();

    if (!email || !form.password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/login`,
        {
          email,
          password: form.password
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error('Invalid response from server.');
      }

      localStorage.setItem('finwise-token', token);

      localStorage.setItem(
        'finwise-auth-user',
        JSON.stringify(user)
      );

      localStorage.setItem(
        'finwise-last-login-email',
        user.email.toLowerCase()
      );

      sessionStorage.setItem('finwise-tab-auth', 'true');

      navigate('/', { replace: true });

    } catch (err) {
      console.error('Login error:', err);

      if (err.response) {
        setError(
          err.response.data?.message ||
          `Login failed (${err.response.status}).`
        );
      } else if (err.code === 'ECONNABORTED') {
        setError('Request timed out. Please check your backend.');
      } else if (err.message === 'Invalid response from server.') {
        setError(err.message);
      } else {
        setError(
          'Cannot connect to server. Check that your backend is running on port 5000.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand-panel">
        <h1>FinWise</h1>

        <p className="auth-brand-subtitle">
          SMART PERSONAL FINANCE
        </p>

        <div className="auth-brand-content">
          <h2>Make your money work smarter.</h2>

          <p>
            Track expenses, manage budgets and build better
            financial habits with FinWise.
          </p>

          <p>✓ Track your daily transactions</p>
          <p>✓ Monitor your savings goals</p>
          <p>✓ Understand your spending patterns</p>
        </div>

        <p className="auth-brand-footer">
          Your money. Your goals. Your future.
        </p>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-container">
          <h2>Welcome Back!</h2>

          <p className="auth-description">
            Sign in to continue to your FinWise account.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">
              Email Address
            </label>

            <input
              id="login-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />

            <label htmlFor="login-password">
              Password
            </label>

            <input
              id="login-password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />

            <div className="auth-forgot-password">
              <Link to="/forgot-password">
                Forgot Password?
              </Link>
            </div>

            <button type="submit" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In →'}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{' '}
            <Link to="/register">Create account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
