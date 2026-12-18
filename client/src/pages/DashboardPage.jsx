import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  CalendarCheck,
  Clock,
  Coffee,
  Moon,
  Plus,
  Sun,
  Sunrise,
} from 'lucide-react';
import {
  GLUCOSE_TARGET_NOTE,
  TIME_SLOTS,
  computeSummary,
  formatDateISO,
  getGlucoseToneClass,
  getReadingStatus,
} from '../data/demoData';
import { useSweety } from '../context/SweetyContext';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import { SummaryCard } from '../components/SummaryCard';
import { ReadingsTable } from '../components/ReadingsTable';
import { ConfirmDialog } from '../components/ConfirmDialog';
import './DashboardPage.css';

const SLOT_ICONS = {
  morning: Sunrise,
  after_breakfast: Coffee,
  after_lunch: Sun,
  after_dinner: Moon,
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const {
    user,
    readings,
    readingsLoading,
    readingsError,
    deleteReading,
  } = useSweety();
  const navigate = useNavigate();
  const [readingToDelete, setReadingToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const todayISO = formatDateISO(new Date());
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const todayReadings = readings.filter((r) => r.date === todayISO);
  const todaySummary = computeSummary(todayReadings);

  const recentReadings = [...readings]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const firstName = user?.fullName?.split(' ')[0] || 'there';

  async function handleConfirmDelete() {
    if (!readingToDelete) return;
    setDeleteError('');
    try {
      await deleteReading(readingToDelete.id);
      setReadingToDelete(null);
    } catch (err) {
      setDeleteError(err.message || 'Unable to delete reading.');
      setReadingToDelete(null);
    }
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard__header">
        <div>
          <p className="dashboard__date">{todayFormatted}</p>
          <h1 className="dashboard__greeting">
            {getGreeting()}, {firstName}
          </h1>
          <p className="dashboard__subtext">
            Here is how your blood sugar looks today.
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

      {(readingsError || deleteError) && (
        <div className="form-alert" role="alert">
          <span>{deleteError || readingsError}</span>
        </div>
      )}

      {readingsLoading && readings.length === 0 && (
        <p className="dashboard__subtext">Loading your readings...</p>
      )}

      {/* Four Daily Time-Slot Cards */}
      <section aria-labelledby="today-slots-heading" className="dashboard__section">
        <div className="section-header">
          <h2 id="today-slots-heading" className="section-title">
            Today&apos;s check-ins
          </h2>
          <span className="section-meta">
            {todayReadings.length} of 4 completed
          </span>
        </div>

        <div className="slots-grid">
          {TIME_SLOTS.map((slot) => {
            const slotReading = todayReadings.find(
              (r) => r.timeSlot === slot.id
            );
            const status = getReadingStatus(slotReading?.value, slot.id);
            const SlotIcon = SLOT_ICONS[slot.id] || Clock;

            return (
              <div
                key={slot.id}
                className={`slot-card card slot-card--${slot.id} ${
                  slotReading ? 'slot-card--recorded' : 'slot-card--empty'
                }`}
              >
                <div className="slot-card__header">
                  <div className="slot-card__title-group">
                    <span
                      className={`slot-card__icon slot-card__icon--${slot.id}`}
                      aria-hidden="true"
                    >
                      <SlotIcon size={18} strokeWidth={2} />
                    </span>
                    <div>
                      <h3 className="slot-card__title">{slot.label}</h3>
                      <p className="slot-card__desc">{slot.description}</p>
                    </div>
                  </div>
                  <StatusBadge label={status.label} tone={status.tone} />
                </div>

                {slotReading ? (
                  <div className="slot-card__body">
                    <div className="slot-card__reading">
                      <span
                        className={`slot-card__value ${getGlucoseToneClass(
                          slotReading.value
                        )}`}
                      >
                        {slotReading.value}
                      </span>
                      <span className="slot-card__unit">mg/dL</span>
                    </div>
                    <div className="slot-card__footer">
                      <span className="slot-card__note">{status.helper}</span>
                      <Link
                        to={`/readings/${slotReading.id}/edit`}
                        className="slot-card__action"
                      >
                        Update
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="slot-card__empty-body">
                    <p className="slot-card__empty-text">
                      <Clock size={16} aria-hidden="true" />
                      <span>Waiting for today&apos;s reading</span>
                    </p>
                    <Button
                      variant="soft"
                      size="sm"
                      onClick={() =>
                        navigate(`/readings/new?slot=${slot.id}`)
                      }
                    >
                      <Plus size={16} />
                      <span>Add reading</span>
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Daily Summary */}
      <section aria-labelledby="daily-summary-heading" className="dashboard__section">
        <div className="section-header">
          <h2 id="daily-summary-heading" className="section-title">
            Today&apos;s summary
          </h2>
        </div>

        <div className="summary-grid">
          <SummaryCard
            label="Highest reading"
            value={todaySummary.highest}
            unit="mg/dL"
            icon={ArrowUp}
            glucoseStatus={
              todaySummary.highest !== null
                ? getReadingStatus(todaySummary.highest)
                : null
            }
          />
          <SummaryCard
            label="Lowest reading"
            value={todaySummary.lowest}
            unit="mg/dL"
            icon={ArrowDown}
            glucoseStatus={
              todaySummary.lowest !== null
                ? getReadingStatus(todaySummary.lowest)
                : null
            }
          />
          <SummaryCard
            label="Average reading"
            value={todaySummary.average}
            unit="mg/dL"
            icon={Activity}
            glucoseStatus={
              todaySummary.average !== null
                ? getReadingStatus(todaySummary.average)
                : null
            }
          />
          <SummaryCard
            label="Readings today"
            value={todaySummary.count}
            unit={todaySummary.count === 1 ? 'entry' : 'entries'}
            icon={CalendarCheck}
          />
        </div>
        <p className="glucose-target-note">{GLUCOSE_TARGET_NOTE}</p>
      </section>

      {/* Recent Readings */}
      <section aria-labelledby="recent-readings-heading" className="dashboard__section">
        <div className="section-header">
          <h2 id="recent-readings-heading" className="section-title">
            Recent readings
          </h2>
          <Link to="/readings" className="section-link">
            View all readings
          </Link>
        </div>

        <div className="card recent-card">
          <ReadingsTable
            readings={recentReadings}
            onEdit={(reading) => navigate(`/readings/${reading.id}/edit`)}
            onDelete={(reading) => setReadingToDelete(reading)}
          />
        </div>
      </section>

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
