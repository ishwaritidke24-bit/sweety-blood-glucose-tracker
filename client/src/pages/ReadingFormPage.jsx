import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import {
  TIME_SLOTS,
  formatDateISO,
  getReadingStatus,
} from '../data/demoData';
import { useSweety } from '../context/SweetyContext';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';
import './ReadingFormPage.css';

export function ReadingFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getReadingById, addReading, updateReading, readingsLoading } =
    useSweety();

  const isEditing = Boolean(id);
  const existingReading = isEditing ? getReadingById(id) : null;
  const preselectedSlot = searchParams.get('slot');
  const todayISO = formatDateISO(new Date());

  const [date, setDate] = useState(existingReading?.date || todayISO);
  const [timeSlot, setTimeSlot] = useState(
    existingReading?.timeSlot ||
      (TIME_SLOTS.some((s) => s.id === preselectedSlot)
        ? preselectedSlot
        : 'morning')
  );
  const [value, setValue] = useState(
    existingReading ? String(existingReading.value) : ''
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (existingReading) {
      setDate(existingReading.date);
      setTimeSlot(existingReading.timeSlot);
      setValue(String(existingReading.value));
    }
  }, [existingReading]);

  if (isEditing && readingsLoading && !existingReading) {
    return (
      <div className="reading-form-page">
        <div className="card reading-missing">
          <p>Loading reading...</p>
        </div>
      </div>
    );
  }

  if (isEditing && !existingReading) {
    return (
      <div className="reading-form-page">
        <div className="card reading-missing">
          <h1>Reading not found</h1>
          <p>
            This reading may have been removed. You can return to your dashboard
            or add a new reading.
          </p>
          <div className="reading-missing__actions">
            <Button variant="primary" onClick={() => navigate('/dashboard')}>
              Back to Overview
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const numericValue = Number(value);
  const previewStatus =
    value &&
    Number.isInteger(numericValue) &&
    numericValue >= 40 &&
    numericValue <= 600
      ? getReadingStatus(numericValue, timeSlot)
      : null;

  function validate() {
    const nextErrors = {};

    if (!date) {
      nextErrors.date = 'Please choose a date.';
    } else if (date > todayISO) {
      nextErrors.date = 'Reading date cannot be in the future.';
    }

    if (!timeSlot) {
      nextErrors.timeSlot = 'Please select a time slot.';
    }

    if (!value.trim()) {
      nextErrors.value = 'Please enter your glucose reading.';
    } else if (
      Number.isNaN(numericValue) ||
      !Number.isInteger(numericValue) ||
      numericValue < 40 ||
      numericValue > 600
    ) {
      nextErrors.value =
        'Please enter a whole number between 40 and 600 mg/dL.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!validate()) {
      setFormError('Please check the highlighted fields before saving.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing) {
        await updateReading(id, { date, timeSlot, value: numericValue });
      } else {
        await addReading({ date, timeSlot, value: numericValue });
      }
      navigate('/dashboard');
    } catch (err) {
      setFormError(
        err.message || 'Unable to save this reading. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="reading-form-page">
      <div className="reading-form-page__top">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          disabled={isSubmitting}
        >
          <ArrowLeft size={18} />
          <span>Back</span>
        </Button>
      </div>

      <div className="card reading-form-card">
        <div className="reading-form-card__header">
          <h1 className="reading-form-card__title">
            {isEditing ? 'Edit glucose reading' : 'Add glucose reading'}
          </h1>
          <p className="reading-form-card__subtitle">
            Enter your blood sugar measurement in mg/dL.
          </p>
        </div>

        <form className="reading-form" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="form-alert" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{formError}</span>
            </div>
          )}

          {/* Date Picker */}
          <div className="form-field">
            <label htmlFor="reading-date" className="form-label">
              Date
            </label>
            <input
              id="reading-date"
              type="date"
              max={todayISO}
              className={`form-input ${errors.date ? 'form-input--error' : ''}`}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={isSubmitting}
            />
            {errors.date && (
              <span className="form-field-error">{errors.date}</span>
            )}
          </div>

          {/* Time Slot Selection */}
          <div className="form-field">
            <span className="form-label">Time of day</span>
            <div className="slot-picker" role="radiogroup" aria-label="Time of day">
              {TIME_SLOTS.map((slot) => {
                const selected = timeSlot === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`slot-option ${
                      selected ? 'slot-option--selected' : ''
                    }`}
                    onClick={() => setTimeSlot(slot.id)}
                    disabled={isSubmitting}
                  >
                    <span className="slot-option__title">{slot.label}</span>
                    <span className="slot-option__desc">{slot.description}</span>
                  </button>
                );
              })}
            </div>
            {errors.timeSlot && (
              <span className="form-field-error">{errors.timeSlot}</span>
            )}
          </div>

          {/* Glucose Value */}
          <div className="form-field">
            <label htmlFor="reading-value" className="form-label">
              Glucose reading
            </label>
            <div className="glucose-input-wrap">
              <input
                id="reading-value"
                type="number"
                inputMode="numeric"
                step="1"
                min="40"
                max="600"
                placeholder="e.g. 118"
                className={`form-input glucose-input ${
                  errors.value ? 'form-input--error' : ''
                }`}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                disabled={isSubmitting}
              />
              <span className="glucose-input-unit">mg/dL</span>
            </div>
            {errors.value ? (
              <span className="form-field-error">{errors.value}</span>
            ) : (
              <span className="form-hint">
                Enter a whole number between 40 and 600 mg/dL.
              </span>
            )}

            {previewStatus && (
              <div className="glucose-preview">
                <CheckCircle2 size={16} className="glucose-preview__icon" />
                <span>Reading status:</span>
                <StatusBadge
                  label={previewStatus.label}
                  tone={previewStatus.tone}
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="reading-form__actions">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => navigate('/dashboard')}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Saving...'
                : isEditing
                  ? 'Save changes'
                  : 'Save reading'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
