export const TIME_SLOTS = [
  {
    id: 'morning',
    label: 'Morning (fasting)',
    shortLabel: 'Morning',
    description: 'Before breakfast',
    targetText: 'Target: 70–130 mg/dL',
  },
  {
    id: 'after_breakfast',
    label: 'After breakfast',
    shortLabel: 'After breakfast',
    description: '1–2 hours after eating',
    targetText: 'Target: 70–180 mg/dL',
  },
  {
    id: 'after_lunch',
    label: 'After lunch',
    shortLabel: 'After lunch',
    description: '1–2 hours after eating',
    targetText: 'Target: 70–180 mg/dL',
  },
  {
    id: 'after_dinner',
    label: 'After dinner',
    shortLabel: 'After dinner',
    description: '1–2 hours after eating',
    targetText: 'Target: 70–180 mg/dL',
  },
];

export function getSlotInfo(slotId) {
  return TIME_SLOTS.find((slot) => slot.id === slotId) || TIME_SLOTS[0];
}

export function getReadingStatus(value, slotId) {
  const num = Number(value);
  if (!num || Number.isNaN(num)) {
    return { label: 'Not recorded', tone: 'neutral', helper: 'Tap to add reading' };
  }

  if (num < 70) {
    return { label: 'Low', tone: 'warning', helper: 'Below target range' };
  }

  const isFasting = slotId === 'morning';
  const upperTarget = isFasting ? 130 : 180;
  const upperElevated = isFasting ? 180 : 220;

  if (num <= upperTarget) {
    return { label: 'In target', tone: 'good', helper: 'Right on track' };
  }

  if (num <= upperElevated) {
    return { label: 'Slightly high', tone: 'elevated', helper: 'A bit above target' };
  }

  return { label: 'High', tone: 'warning', helper: 'Above target range' };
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
