import { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Calendar,
  CalendarCheck,
} from 'lucide-react';
import {
  GLUCOSE_TARGET_NOTE,
  TIME_SLOTS,
  formatDateISO,
  formatReadableDate,
  getGlucoseToneClass,
  getReadingStatus,
} from '../data/demoData';
import { apiRequest } from '../utils/api';
import { SummaryCard } from '../components/SummaryCard';
import { StatusBadge } from '../components/StatusBadge';
import './ReportsPage.css';

const EMPTY_SUMMARY = {
  highest: null,
  lowest: null,
  average: null,
  count: 0,
};

function formatShortMonthDay(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatMonthYear(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function RangeBreakdownBar({ readings }) {
  if (!readings || !readings.length) {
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
  const safeSummary = summary || EMPTY_SUMMARY;

  return (
    <div className="report-metrics-grid">
      <SummaryCard
        label="Highest reading"
        value={safeSummary.highest}
        unit="mg/dL"
        icon={ArrowUp}
        glucoseStatus={
          safeSummary.highest !== null
            ? getReadingStatus(safeSummary.highest)
            : null
        }
      />
      <SummaryCard
        label="Lowest reading"
        value={safeSummary.lowest}
        unit="mg/dL"
        icon={ArrowDown}
        glucoseStatus={
          safeSummary.lowest !== null
            ? getReadingStatus(safeSummary.lowest)
            : null
        }
      />
      <SummaryCard
        label="Average reading"
        value={safeSummary.average}
        unit="mg/dL"
        icon={Activity}
        glucoseStatus={
          safeSummary.average !== null
            ? getReadingStatus(safeSummary.average)
            : null
        }
      />
      <SummaryCard
        label="Number of readings"
        value={safeSummary.count}
        unit={safeSummary.count === 1 ? 'reading' : 'readings'}
        icon={CalendarCheck}
      />
    </div>
  );
}

export function ReportsPage() {
  const todayISO = formatDateISO(new Date());
  const [selectedDate, setSelectedDate] = useState(todayISO);

  const [dailyReport, setDailyReport] = useState(null);
  const [mtdReport, setMtdReport] = useState(null);
  const [prevMonthReport, setPrevMonthReport] = useState(null);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reportsError, setReportsError] = useState('');

  useEffect(() => {
    let isActive = true;
    setReportsLoading(true);
    setReportsError('');

    const query = `?date=${encodeURIComponent(selectedDate)}`;

    Promise.all([
      apiRequest(`/api/reports/daily${query}`),
      apiRequest(`/api/reports/month-to-date${query}`),
      apiRequest(`/api/reports/previous-month${query}`),
    ])
      .then(([daily, mtd, prev]) => {
        if (!isActive) return;
        setDailyReport(daily);
        setMtdReport(mtd);
        setPrevMonthReport(prev);
      })
      .catch((err) => {
        if (!isActive) return;
        setReportsError(err.message || 'Unable to load reports right now.');
      })
      .finally(() => {
        if (isActive) {
          setReportsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [selectedDate]);

  const dailyReadings = dailyReport?.readings || [];
  const mtdReadings = mtdReport?.readings || [];
  const prevMonthReadings = prevMonthReport?.readings || [];

  const mtdSubtitle = mtdReport
    ? `${formatShortMonthDay(mtdReport.startDate)} – ${formatShortMonthDay(mtdReport.endDate)}`
    : formatMonthYear(selectedDate);

  const prevMonthSubtitle = prevMonthReport
    ? formatMonthYear(prevMonthReport.startDate)
    : 'Previous calendar month';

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

      {reportsError && (
        <div className="form-alert" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{reportsError}</span>
        </div>
      )}

      {reportsLoading && !dailyReport && (
        <p className="reports-loading">Loading your reports...</p>
      )}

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
              max={todayISO}
              className="form-input report-date-input"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
            />
          </div>
        </div>

        <ReportSummaryGrid summary={dailyReport?.summary} />

        <div className="daily-slots-breakdown">
          <h3 className="daily-slots-breakdown__title">Readings by time slot</h3>
          {dailyReadings.length === 0 && !reportsLoading ? (
            <p className="report-empty">
              No readings recorded on {formatReadableDate(selectedDate)}.
            </p>
          ) : (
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
                          <span
                            className={`daily-slot-row__val ${getGlucoseToneClass(
                              reading.value
                            )}`}
                          >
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
          )}
        </div>
      </section>

      {/* 2. Month-to-Date Report */}
      <section className="report-section card" aria-labelledby="mtd-report-heading">
        <div className="report-section__header">
          <div>
            <h2 id="mtd-report-heading" className="report-section__title">
              Month-to-date report
            </h2>
            <p className="report-section__subtitle">{mtdSubtitle}</p>
          </div>
        </div>

        <ReportSummaryGrid summary={mtdReport?.summary} />
        {mtdReadings.length > 0 ? (
          <RangeBreakdownBar readings={mtdReadings} />
        ) : (
          !reportsLoading && (
            <p className="report-empty">
              No readings recorded in this month-to-date period yet.
            </p>
          )
        )}
      </section>

      {/* 3. Previous-Month Report */}
      <section className="report-section card" aria-labelledby="prev-month-report-heading">
        <div className="report-section__header">
          <div>
            <h2 id="prev-month-report-heading" className="report-section__title">
              Previous-month report
            </h2>
            <p className="report-section__subtitle">{prevMonthSubtitle}</p>
          </div>
        </div>

        <ReportSummaryGrid summary={prevMonthReport?.summary} />
        {prevMonthReadings.length > 0 ? (
          <RangeBreakdownBar readings={prevMonthReadings} />
        ) : (
          !reportsLoading && (
            <p className="report-empty">
              No readings were recorded in {prevMonthSubtitle}.
            </p>
          )
        )}
      </section>

      <p className="glucose-target-note">{GLUCOSE_TARGET_NOTE}</p>
    </div>
  );
}
