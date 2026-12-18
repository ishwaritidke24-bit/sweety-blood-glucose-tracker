import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { Button } from '../components/Button';
import { useSweety } from '../context/SweetyContext';
import './AuthPages.css';

export function SignupPage() {
  const navigate = useNavigate();
  const { signup } = useSweety();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate() {
    const nextErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    } else if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Name must be at least 2 characters long.';
    }

    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please choose a password.';
    } else if (password.length < 8 || !/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
      nextErrors.password =
        'Password must be at least 8 characters and include a letter and a number.';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match yet.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!validate()) {
      setFormError('Please fix the highlighted fields to create your account.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signup({ fullName, email, password });
      navigate('/dashboard');
    } catch (err) {
      setFormError(
        err.message || 'Unable to create your account. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start keeping track of your daily glucose levels in one calm place."
      footer={
        <span>
          Already have an account? <Link to="/login">Sign in</Link>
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
          <label htmlFor="signup-name" className="form-label">
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            className={`form-input ${errors.fullName ? 'form-input--error' : ''}`}
            placeholder="e.g. Maya Patel"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
            disabled={isSubmitting}
          />
          {errors.fullName && (
            <span className="form-field-error">{errors.fullName}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="signup-email" className="form-label">
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            className={`form-input ${errors.email ? 'form-input--error' : ''}`}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            disabled={isSubmitting}
          />
          {errors.email && (
            <span className="form-field-error">{errors.email}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="signup-password" className="form-label">
            Password
          </label>
          <div className="password-input-wrap">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              className={`form-input ${errors.password ? 'form-input--error' : ''}`}
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              disabled={isSubmitting}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              disabled={isSubmitting}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <span className="form-hint">
            Use at least 8 characters, including letters and numbers.
          </span>
          {errors.password && (
            <span className="form-field-error">{errors.password}</span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="signup-confirm" className="form-label">
            Confirm password
          </label>
          <div className="password-input-wrap">
            <input
              id="signup-confirm"
              type={showConfirm ? 'text' : 'password'}
              className={`form-input ${
                errors.confirmPassword ? 'form-input--error' : ''
              }`}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              disabled={isSubmitting}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              disabled={isSubmitting}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <span className="form-field-error">{errors.confirmPassword}</span>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  );
}
