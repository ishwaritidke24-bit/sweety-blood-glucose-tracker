import './StatusBadge.css';

export function StatusBadge({ label, tone = 'neutral' }) {
  return (
    <span className={`status-badge status-badge--${tone}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      {label}
    </span>
  );
}
