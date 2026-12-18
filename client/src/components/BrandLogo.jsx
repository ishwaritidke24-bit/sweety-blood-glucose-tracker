import { HeartPulse } from 'lucide-react';
import './BrandLogo.css';

export function BrandLogo({ showTagline = false, size = 'md' }) {
  return (
    <div className={`brand-logo brand-logo--${size}`}>
      <div className="brand-logo__mark" aria-hidden="true">
        <HeartPulse size={size === 'lg' ? 24 : 20} strokeWidth={2.2} />
      </div>
      <div className="brand-logo__text">
        <span className="brand-logo__name">Sweety</span>
        {showTagline && (
          <span className="brand-logo__tagline">
            Your daily health, made easier.
          </span>
        )}
      </div>
    </div>
  );
}
