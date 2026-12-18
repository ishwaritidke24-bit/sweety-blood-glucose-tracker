export const TIME_SLOTS = [
  {
    id: 'morning',
    label: 'Morning (fasting)',
    shortLabel: 'Morning',
    description: 'Before breakfast',
    targetText: 'Illustrative target: 70–140 mg/dL',
  },
  {
    id: 'after_breakfast',
    label: 'After breakfast',
    shortLabel: 'After breakfast',
    description: '1–2 hours after eating',
    targetText: 'Illustrative target: 70–140 mg/dL',
  },
  {
    id: 'after_lunch',
    label: 'After lunch',
    shortLabel: 'After lunch',
    description: '1–2 hours after eating',
    targetText: 'Illustrative target: 70–140 mg/dL',
  },
  {
    id: 'after_dinner',
    label: 'After dinner',
    shortLabel: 'After dinner',
    description: '1–2 hours after eating',
    targetText: 'Illustrative target: 70–140 mg/dL',
  },
];

export const GLUCOSE_THRESHOLDS = {
  lowMax: 69,
  inRangeMax: 140,
  elevatedMax: 180,
};

export const GLUCOSE_TARGET_NOTE =
  'Target ranges (70–140 mg/dL) are illustrative; individual targets may vary.';

export function getSlotInfo(slotId) {
  return TIME_SLOTS.find((slot) => slot.id === slotId) || TIME_SLOTS[0];
}

export function getReadingStatus(value) {
  if (value === null || value === undefined || value === '') {
    return { label: 'Not recorded', tone: 'neutral', helper: 'Tap to add reading' };
  }

  const num = Number(value);
  if (Number.isNaN(num)) {
    return { label: 'Not recorded', tone: 'neutral', helper: 'Tap to add reading' };
  }

  if (num <= GLUCOSE_THRESHOLDS.lowMax) {
    return { label: 'Low', tone: 'warning', helper: 'Below 70 mg/dL' };
  }

  if (num <= GLUCOSE_THRESHOLDS.inRangeMax) {
    return { label: 'In Range', tone: 'good', helper: 'Within 70–140 mg/dL' };
  }

  if (num <= GLUCOSE_THRESHOLDS.elevatedMax) {
    return { label: 'Elevated', tone: 'elevated', helper: '141–180 mg/dL' };
  }

  return { label: 'High', tone: 'warning', helper: 'Above 180 mg/dL' };
}

export function getGlucoseToneClass(value) {
  const { tone } = getReadingStatus(value);
  return `glucose-value--${tone}`;
}

export function formatDateISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function computeSummary(readings) {
  if (!readings.length) {
    return {
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    };
  }

  const values = readings.map((r) => Number(r.value));
  const sum = values.reduce((acc, v) => acc + v, 0);

  return {
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round(sum / values.length),
    count: values.length,
  };
}
