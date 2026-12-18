export const TIME_SLOTS = [
  {
    id: 'morning_fasting',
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

  const isFasting = slotId === 'morning_fasting';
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

function daysAgoISO(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return formatDateISO(d);
}

function prevMonthISO(dayOfMonth) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(dayOfMonth, maxDay));
  return formatDateISO(d);
}

export const DEMO_USER = {
  id: 1,
  fullName: 'Maya Patel',
  email: 'maya.patel@example.com',
};

export const INITIAL_DEMO_READINGS = [
  // Today (3 of 4 slots filled so the user sees both filled and empty states)
  {
    id: 'r-101',
    date: daysAgoISO(0),
    timeSlot: 'morning_fasting',
    value: 106,
  },
  {
    id: 'r-102',
    date: daysAgoISO(0),
    timeSlot: 'after_breakfast',
    value: 142,
  },
  {
    id: 'r-103',
    date: daysAgoISO(0),
    timeSlot: 'after_lunch',
    value: 158,
  },

  // Yesterday
  {
    id: 'r-104',
    date: daysAgoISO(1),
    timeSlot: 'morning_fasting',
    value: 112,
  },
  {
    id: 'r-105',
    date: daysAgoISO(1),
    timeSlot: 'after_breakfast',
    value: 149,
  },
  {
    id: 'r-106',
    date: daysAgoISO(1),
    timeSlot: 'after_lunch',
    value: 164,
  },
  {
    id: 'r-107',
    date: daysAgoISO(1),
    timeSlot: 'after_dinner',
    value: 186,
  },

  // 2 days ago
  {
    id: 'r-108',
    date: daysAgoISO(2),
    timeSlot: 'morning_fasting',
    value: 98,
  },
  {
    id: 'r-109',
    date: daysAgoISO(2),
    timeSlot: 'after_breakfast',
    value: 134,
  },
  {
    id: 'r-110',
    date: daysAgoISO(2),
    timeSlot: 'after_dinner',
    value: 151,
  },

  // Earlier this month
  {
    id: 'r-111',
    date: daysAgoISO(4),
    timeSlot: 'morning_fasting',
    value: 118,
  },
  {
    id: 'r-112',
    date: daysAgoISO(4),
    timeSlot: 'after_lunch',
    value: 174,
  },
  {
    id: 'r-113',
    date: daysAgoISO(6),
    timeSlot: 'morning_fasting',
    value: 104,
  },
  {
    id: 'r-114',
    date: daysAgoISO(6),
    timeSlot: 'after_dinner',
    value: 162,
  },

  // Previous month readings for Monthly Report comparison
  {
    id: 'r-201',
    date: prevMonthISO(5),
    timeSlot: 'morning_fasting',
    value: 124,
  },
  {
    id: 'r-202',
    date: prevMonthISO(5),
    timeSlot: 'after_breakfast',
    value: 168,
  },
  {
    id: 'r-203',
    date: prevMonthISO(12),
    timeSlot: 'morning_fasting',
    value: 119,
  },
  {
    id: 'r-204',
    date: prevMonthISO(12),
    timeSlot: 'after_lunch',
    value: 192,
  },
  {
    id: 'r-205',
    date: prevMonthISO(18),
    timeSlot: 'after_dinner',
    value: 175,
  },
  {
    id: 'r-206',
    date: prevMonthISO(24),
    timeSlot: 'morning_fasting',
    value: 108,
  },
];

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
