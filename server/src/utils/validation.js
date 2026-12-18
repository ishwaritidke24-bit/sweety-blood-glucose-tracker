const ALLOWED_TIME_SLOTS = [
  'morning',
  'after_breakfast',
  'after_lunch',
  'after_dinner',
];

function normalizeEmail(email) {
  if (typeof email !== 'string') return '';
  return email.trim().toLowerCase();
}

function isValidEmail(email) {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
}

function isValidTimeSlot(slot) {
  return typeof slot === 'string' && ALLOWED_TIME_SLOTS.includes(slot);
}

function isValidGlucoseValue(value) {
  return Number.isInteger(value) && value >= 40 && value <= 600;
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function findMissingFields(payload, requiredFields) {
  if (!payload || typeof payload !== 'object') {
    return [...requiredFields];
  }

  return requiredFields.filter((field) => {
    const val = payload[field];
    return val === undefined || val === null || (typeof val === 'string' && val.trim() === '');
  });
}

module.exports = {
  ALLOWED_TIME_SLOTS,
  normalizeEmail,
  isValidEmail,
  isValidTimeSlot,
  isValidGlucoseValue,
  isValidDateString,
  findMissingFields,
};
