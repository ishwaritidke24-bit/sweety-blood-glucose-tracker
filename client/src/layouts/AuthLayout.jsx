import { BrandLogo } from '../components/BrandLogo';
import './AuthLayout.css';

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-brand">
          <BrandLogo showTagline size="lg" />
        </div>

        <main className="auth-card card">
          <div className="auth-card__header">
            <h1 className="auth-card__title">{title}</h1>
            <p className="auth-card__subtitle">{subtitle}</p>
          </div>
          {children}
        </main>

        {footer && <div className="auth-footer">{footer}</div>}
      </div>
    </div>
  );
}
