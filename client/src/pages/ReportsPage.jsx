import { useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Calendar,
  CalendarCheck,
} from 'lucide-react';
import {
  TIME_SLOTS,
  computeSummary,
  formatDateISO,
  formatReadableDate,
  getReadingStatus,
} from '../data/demoData';
import { useSweety } from '../context/SweetyContext';
import { SummaryCard } from '../components/SummaryCard';
import { StatusBadge } from '../components/StatusBadge';
import './ReportsPage.css';

function RangeBreakdownBar({ readings }) {
  if (!readings.length) {
    return null;
  }

  let inTarget = 0;
  let elevated = 0;
  let attention = 0;

  readings.forEach((r) => {
    const status = getReadingStatus(r.value, r.timeSlot);
    if (status.tone === 'good') inTarget += 1;
    else if (status.tone === 'elevated') elevated += 1;
    else attention += 1;
  });

  const total = readings.length;
  const inTargetPct = Math.round((inTarget / total) * 100);
  const elevatedPct = Math.round((elevated / total) * 100);
  const attentionPct = Math.max(0, 100 - inTargetPct - elevatedPct);

  return (
    <div className="range-bar-wrap">
      <div className="range-bar__header">
        <span className="range-bar__title">Readings in target range</span>
        <span className="range-bar__pct">{inTargetPct}% in target</span>
      </div>
      <div className="range-bar" role="img" aria-label={`${inTargetPct}% in target range`}>
        {inTarget > 0 && (
          <div
            className="range-bar__segment range-bar__segment--good"
            style={{ width: `${inTargetPct}%` }}
          />
        )}
        {elevated > 0 && (
          <div
            className="range-bar__segment range-bar__segment--elevated"
            style={{ width: `${elevatedPct}%` }}
          />
        )}
        {attention > 0 && (
          <div
            className="range-bar__segment range-bar__segment--warning"
            style={{ width: `${attentionPct}%` }}
          />
        )}
      </div>
      <div className="range-bar__legend">
        <span className="legend-item">
          <span className="legend-dot legend-dot--good" />
          In target ({inTarget})
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--elevated" />
          Slightly high ({elevated})
        </span>
        <span className="legend-item">
          <span className="legend-dot legend-dot--warning" />
          Needs attention ({attention})
        </span>
      </div>
    </div>
  );
}

function ReportSummaryGrid({ summary }) {
  return (
    <div className="report-metrics-grid">
      <SummaryCard
        label="Highest reading"
        value={summary.highest}
        unit="mg/dL"
        icon={ArrowUp}
      />
      <SummaryCard
        label="Lowest reading"
        value={summary.lowest}
        unit="mg/dL"
        icon={ArrowDown}
      />
      <SummaryCard
        label="Average reading"
        value={summary.average}
        unit="mg/dL"
        icon={Activity}
      />
      <SummaryCard
        label="Number of readings"
        value={summary.count}
        unit={summary.count === 1 ? 'reading' : 'readings'}
        icon={CalendarCheck}
      />
    </div>
  );
}

export function ReportsPage() {
  const { readings } = useSweety();
  const [selectedDate, setSelectedDate] = useState(formatDateISO(new Date()));

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonth = prevMonthDate.getMonth();

  const currentMonthName = now.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const prevMonthName = prevMonthDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  // Daily report data
  const dailyReadings = readings.filter((r) => r.date === selectedDate);
  const dailySummary = computeSummary(dailyReadings);

  // Month-to-date data
  const mtdReadings = readings.filter((r) => {
    const [y, m] = r.date.split('-').map(Number);
    return y === currentYear && m - 1 === currentMonth;
  });
  const mtdSummary = computeSummary(mtdReadings);

  // Previous-month data
  const prevMonthReadings = readings.filter((r) => {
    const [y, m] = r.date.split('-').map(Number);
    return y === prevYear && m - 1 === prevMonth;
  });
  const prevMonthSummary = computeSummary(prevMonthReadings);

  return (
    <div className="reports-page">
      <header className="reports-page__header">
        <div>
          <h1 className="reports-page__title">Reports</h1>
          <p className="reports-page__subtitle">
            Simple summaries of your daily and monthly blood glucose levels.
          </p>
        </div>
      </header>

      {/* 1. Daily Report */}
      <section className="report-section card" aria-labelledby="daily-report-heading">
        <div className="report-section__header">
          <div>
            <h2 id="daily-report-heading" className="report-section__title">
              Daily report
            </h2>
            <p className="report-section__subtitle">
              {formatReadableDate(selectedDate)}
            </p>
          </div>

          <div className="report-date-picker">
            <label htmlFor="report-date" className="sr-only">
              Select date for daily report
            </label>
            <Calendar size={18} className="report-date-picker__icon" aria-hidden="true" />
            <input
              id="report-date"
              type="date"
              className="form-input report-date-input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        </div>

        <ReportSummaryGrid summary={dailySummary} />

        <div className="daily-slots-breakdown">
          <h3 className="daily-slots-breakdown__title">Readings by time slot</h3>
          <div className="daily-slots-list">
            {TIME_SLOTS.map((slot) => {
              const reading = dailyReadings.find((r) => r.timeSlot === slot.id);
              const status = getReadingStatus(reading?.value, slot.id);

              return (
                <div key={slot.id} className="daily-slot-row">
                  <div className="daily-slot-row__info">
                    <span className="daily-slot-row__name">{slot.label}</span>
                    <span className="daily-slot-row__desc">{slot.description}</span>
                  </div>
                  <div className="daily-slot-row__result">
                    {reading ? (
                      <>
                        <span className="daily-slot-row__val">
                          {reading.value} mg/dL
                        </span>
                        <StatusBadge label={status.label} tone={status.tone} />
                      </>
                    ) : (
                      <span className="daily-slot-row__empty">Not recorded</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Month-to-Date Report */}
      <section className="report-section card" aria-labelledby="mtd-report-heading">
        <div className="report-section__header">
          <div>
            <h2 id="mtd-report-heading" className="report-section__title">
              Month-to-date report
            </h2>
            <p className="report-section__subtitle">{currentMonthName}</p>
          </div>
        </div>

        <ReportSummaryGrid summary={mtdSummary} />
        <RangeBreakdownBar readings={mtdReadings} />
      </section>

      {/* 3. Previous-Month Report */}
      <section className="report-section card" aria-labelledby="prev-month-report-heading">
        <div className="report-section__header">
          <div>
            <h2 id="prev-month-report-heading" className="report-section__title">
              Previous-month report
            </h2>
            <p className="report-section__subtitle">{prevMonthName}</p>
          </div>
        </div>

        <ReportSummaryGrid summary={prevMonthSummary} />
        <RangeBreakdownBar readings={prevMonthReadings} />
      </section>
    </div>
  );
}
