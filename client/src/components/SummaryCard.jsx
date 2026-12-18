import { StatusBadge } from './StatusBadge';
import './SummaryCard.css';

export function SummaryCard({
  label,
  value,
  unit,
  icon: Icon,
  tone = 'default',
  glucoseStatus = null,
}) {
  const hasValue = value !== null && value !== undefined;
  const valueClass =
    hasValue && glucoseStatus
      ? `summary-card__value glucose-value--${glucoseStatus.tone}`
      : 'summary-card__value';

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
        <span className={valueClass}>{hasValue ? value : '—'}</span>
        {unit && hasValue && (
          <span className="summary-card__unit">{unit}</span>
        )}
      </div>
      {hasValue && glucoseStatus && glucoseStatus.tone !== 'neutral' && (
        <div className="summary-card__status">
          <StatusBadge label={glucoseStatus.label} tone={glucoseStatus.tone} />
        </div>
      )}
    </div>
  );
}
