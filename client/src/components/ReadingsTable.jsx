import { Pencil, Trash2 } from 'lucide-react';
import {
  formatReadableDate,
  getGlucoseToneClass,
  getReadingStatus,
  getSlotInfo,
} from '../data/demoData';
import { StatusBadge } from './StatusBadge';
import { Button } from './Button';
import './ReadingsTable.css';

export function ReadingsTable({
  readings,
  onEdit,
  onDelete,
  emptyTitle = 'No readings recorded yet',
  emptyDescription = 'Add your first blood glucose reading to start tracking your progress.',
}) {
  if (!readings.length) {
    return (
      <div className="readings-empty">
        <p className="readings-empty__title">{emptyTitle}</p>
        <p className="readings-empty__desc">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="readings-list">
      {/* Desktop / Tablet Table */}
      <div className="readings-table-wrap">
        <table className="readings-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Time slot</th>
              <th>Glucose</th>
              <th>Status</th>
              <th className="readings-table__actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {readings.map((reading) => {
              const slot = getSlotInfo(reading.timeSlot);
              const status = getReadingStatus(reading.value, reading.timeSlot);

              return (
                <tr key={reading.id}>
                  <td className="readings-table__date">
                    {formatReadableDate(reading.date)}
                  </td>
                  <td>{slot.label}</td>
                  <td>
                    <span
                      className={`readings-table__value ${getGlucoseToneClass(
                        reading.value
                      )}`}
                    >
                      {reading.value}
                    </span>{' '}
                    <span className="readings-table__unit">mg/dL</span>
                  </td>
                  <td>
                    <StatusBadge label={status.label} tone={status.tone} />
                  </td>
                  <td className="readings-table__actions">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(reading)}
                      aria-label={`Edit ${slot.label} reading from ${reading.date}`}
                    >
                      <Pencil size={16} />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="readings-delete-btn"
                      onClick={() => onDelete(reading)}
                      aria-label={`Delete ${slot.label} reading from ${reading.date}`}
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="readings-mobile-cards">
        {readings.map((reading) => {
          const slot = getSlotInfo(reading.timeSlot);
          const status = getReadingStatus(reading.value, reading.timeSlot);

          return (
            <div key={reading.id} className="reading-mobile-card">
              <div className="reading-mobile-card__top">
                <div>
                  <p className="reading-mobile-card__slot">{slot.label}</p>
                  <p className="reading-mobile-card__date">
                    {formatReadableDate(reading.date)}
                  </p>
                </div>
                <StatusBadge label={status.label} tone={status.tone} />
              </div>

              <div className="reading-mobile-card__bottom">
                <div className="reading-mobile-card__glucose">
                  <span
                    className={`readings-table__value ${getGlucoseToneClass(
                      reading.value
                    )}`}
                  >
                    {reading.value}
                  </span>{' '}
                  <span className="readings-table__unit">mg/dL</span>
                </div>
                <div className="reading-mobile-card__actions">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onEdit(reading)}
                  >
                    <Pencil size={15} />
                    <span>Edit</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="readings-delete-btn"
                    onClick={() => onDelete(reading)}
                  >
                    <Trash2 size={15} />
                    <span>Delete</span>
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
