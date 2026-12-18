import './SummaryCard.css';

export function SummaryCard({ label, value, unit, icon: Icon, tone = 'default' }) {
  return (
    <div className={`summary-card card summary-card--${tone}`}>
      <div className="summary-card__top">
        <span className="summary-card__label">{label}</span>
        {Icon && (
          <span className="summary-card__icon" aria-hidden="true">
            <Icon size={18} strokeWidth={2} />
          </span>
        )}
      </div>
      <div className="summary-card__value-row">
        <span className="summary-card__value">
          {value !== null && value !== undefined ? value : '—'}
        </span>
        {unit && value !== null && value !== undefined && (
          <span className="summary-card__unit">{unit}</span>
        )}
      </div>
    </div>
  );
}
