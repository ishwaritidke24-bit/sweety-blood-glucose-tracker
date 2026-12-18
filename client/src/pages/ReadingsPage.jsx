import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Plus, X } from 'lucide-react';
import { TIME_SLOTS } from '../data/demoData';
import { useSweety } from '../context/SweetyContext';
import { Button } from '../components/Button';
import { ReadingsTable } from '../components/ReadingsTable';
import { ConfirmDialog } from '../components/ConfirmDialog';
import './ReadingsPage.css';

export function ReadingsPage() {
  const {
    readings,
    readingsLoading,
    readingsError,
    fetchReadings,
    deleteReading,
  } = useSweety();
  const navigate = useNavigate();

  const [selectedSlot, setSelectedSlot] = useState('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [dateFilteredReadings, setDateFilteredReadings] = useState(null);
  const [readingToDelete, setReadingToDelete] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (!selectedDate) {
      setDateFilteredReadings(null);
      return;
    }

    let isActive = true;
    fetchReadings(selectedDate)
      .then((list) => {
        if (isActive) {
          setDateFilteredReadings(list);
        }
      })
      .catch(() => {});

    return () => {
      isActive = false;
    };
  }, [selectedDate, fetchReadings]);

  const sourceReadings = selectedDate && dateFilteredReadings !== null
    ? dateFilteredReadings
    : readings;

  const filteredReadings = sourceReadings.filter(
    (r) => selectedSlot === 'all' || r.timeSlot === selectedSlot
  );

  async function handleConfirmDelete() {
    if (!readingToDelete) return;
    setActionError('');
    try {
      await deleteReading(readingToDelete.id);
      if (selectedDate && dateFilteredReadings !== null) {
        setDateFilteredReadings((prev) =>
          prev.filter((item) => item.id !== readingToDelete.id)
        );
      }
      setReadingToDelete(null);
    } catch (err) {
      setActionError(err.message || 'Unable to delete reading.');
      setReadingToDelete(null);
    }
  }

  return (
    <div className="readings-page">
      <header className="readings-page__header">
        <div>
          <h1 className="readings-page__title">My Readings</h1>
          <p className="readings-page__subtitle">
            View, update, or remove your saved blood glucose readings.
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={() => navigate('/readings/new')}
        >
          <Plus size={20} />
          <span>Add Reading</span>
        </Button>
      </header>

      <div className="readings-controls">
        <div className="readings-filters" role="group" aria-label="Filter by time of day">
          <button
            type="button"
            className={`filter-pill ${
              selectedSlot === 'all' ? 'filter-pill--active' : ''
            }`}
            onClick={() => setSelectedSlot('all')}
          >
            All times
          </button>
          {TIME_SLOTS.map((slot) => (
            <button
              key={slot.id}
              type="button"
              className={`filter-pill ${
                selectedSlot === slot.id ? 'filter-pill--active' : ''
              }`}
              onClick={() => setSelectedSlot(slot.id)}
            >
              {slot.label}
            </button>
          ))}
        </div>

        <div className="readings-date-filter">
          <label htmlFor="readings-date-filter" className="sr-only">
            Filter by date
          </label>
          <div className="readings-date-input-wrap">
            <Calendar size={16} className="readings-date-icon" aria-hidden="true" />
            <input
              id="readings-date-filter"
              type="date"
              className="form-input readings-date-input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          {selectedDate && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedDate('')}
              aria-label="Clear date filter"
            >
              <X size={16} />
              <span>Clear</span>
            </Button>
          )}
        </div>
      </div>

      {(readingsError || actionError) && (
        <div className="form-alert" role="alert">
          <span>{actionError || readingsError}</span>
        </div>
      )}

      <div className="card readings-page__card">
        {readingsLoading && filteredReadings.length === 0 ? (
          <div className="readings-empty">
            <p className="readings-empty__title">Loading your readings...</p>
          </div>
        ) : (
          <ReadingsTable
            readings={filteredReadings}
            onEdit={(reading) => navigate(`/readings/${reading.id}/edit`)}
            onDelete={(reading) => setReadingToDelete(reading)}
            emptyTitle={
              selectedSlot !== 'all' || selectedDate
                ? 'No readings match this filter'
                : 'No readings recorded yet'
            }
            emptyDescription={
              selectedSlot !== 'all' || selectedDate
                ? 'Try clearing the filter or add a new reading.'
                : 'Add your first blood glucose reading to start tracking your progress.'
            }
          />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(readingToDelete)}
        title="Remove this reading?"
        description={
          readingToDelete
            ? `This will remove your ${readingToDelete.value} mg/dL reading from ${readingToDelete.date}.`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setReadingToDelete(null)}
      />
    </div>
  );
}
