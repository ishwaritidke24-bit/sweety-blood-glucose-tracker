import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { TIME_SLOTS } from '../data/demoData';
import { useSweety } from '../context/SweetyContext';
import { Button } from '../components/Button';
import { ReadingsTable } from '../components/ReadingsTable';
import { ConfirmDialog } from '../components/ConfirmDialog';
import './ReadingsPage.css';

export function ReadingsPage() {
  const { readings, deleteReading } = useSweety();
  const navigate = useNavigate();
  const [selectedSlot, setSelectedSlot] = useState('all');
  const [readingToDelete, setReadingToDelete] = useState(null);

  const filteredReadings = [...readings]
    .filter((r) => selectedSlot === 'all' || r.timeSlot === selectedSlot)
    .sort((a, b) => b.date.localeCompare(a.date));

  function handleConfirmDelete() {
    if (readingToDelete) {
      deleteReading(readingToDelete.id);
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

      <div className="card readings-page__card">
        <ReadingsTable
          readings={filteredReadings}
          onEdit={(reading) => navigate(`/readings/${reading.id}/edit`)}
          onDelete={(reading) => setReadingToDelete(reading)}
          emptyTitle="No readings match this filter"
          emptyDescription="Try selecting another time of day or add a new reading."
        />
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
