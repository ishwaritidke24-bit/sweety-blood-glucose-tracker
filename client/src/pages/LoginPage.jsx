import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { Button } from '../components/Button';
import { useSweety } from '../context/SweetyContext';
import './AuthPages.css';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, loginDemo } = useSweety();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  function validate() {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!validate()) {
      setFormError('Please check the highlighted fields before continuing.');
      return;
    }

    login({ email });
    navigate('/dashboard');
  }

  function handleDemoLogin() {
    loginDemo();
    navigate('/dashboard');
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to view your daily readings and progress."
      footer={
        <span>
          New to Sweety?{' '}
          <Link to="/signup">Create a free account</Link>
        </span>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="form-alert" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{formError}</span>
          </div>
        )}

        <div className="form-field">
          <label htmlFor="login-email" className="form-label">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            className={`form-input ${errors.email ? 'form-input--error' : ''}`}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          {errors.email && (
            <span className="form-field-error">{errors.email}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="login-password" className="form-label">
            Password
          </label>
          <div className="password-input-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className={`form-input ${errors.password ? 'form-input--error' : ''}`}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && (
            <span className="form-field-error">{errors.password}</span>
          )}
        </div>

        <Button type="submit" variant="primary" size="lg" fullWidth>
          Sign in
        </Button>

        <div className="auth-divider">or</div>

        <Button
          type="button"
          variant="soft"
          size="lg"
          fullWidth
          onClick={handleDemoLogin}
        >
          Explore with demo account
        </Button>
      </form>
    </AuthLayout>
  );
}
