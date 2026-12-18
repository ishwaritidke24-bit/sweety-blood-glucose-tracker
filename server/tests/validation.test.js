const {
  ALLOWED_TIME_SLOTS,
  normalizeEmail,
  isValidEmail,
  isValidTimeSlot,
  isValidGlucoseValue,
  isValidDateString,
  findMissingFields,
} = require('../src/utils/validation');

describe('Validation utilities', () => {
  it('normalizes email to trimmed lowercase', () => {
    expect(normalizeEmail('  Maya.Patel@Example.COM  ')).toBe('maya.patel@example.com');
    expect(normalizeEmail(null)).toBe('');
  });

  it('validates email format', () => {
    expect(isValidEmail('patient@example.com')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });

  it('validates permitted glucose time slots', () => {
    expect(ALLOWED_TIME_SLOTS).toEqual([
      'morning',
      'after_breakfast',
      'after_lunch',
      'after_dinner',
    ]);
    expect(isValidTimeSlot('morning')).toBe(true);
    expect(isValidTimeSlot('after_dinner')).toBe(true);
    expect(isValidTimeSlot('midnight')).toBe(false);
  });

  it('validates integer glucose values between 40 and 600', () => {
    expect(isValidGlucoseValue(40)).toBe(true);
    expect(isValidGlucoseValue(120)).toBe(true);
    expect(isValidGlucoseValue(600)).toBe(true);
    expect(isValidGlucoseValue(39)).toBe(false);
    expect(isValidGlucoseValue(601)).toBe(false);
    expect(isValidGlucoseValue(110.5)).toBe(false);
    expect(isValidGlucoseValue('110')).toBe(false);
  });

  it('validates YYYY-MM-DD calendar dates', () => {
    expect(isValidDateString('2026-12-18')).toBe(true);
    expect(isValidDateString('2026-02-30')).toBe(false);
    expect(isValidDateString('18-12-2026')).toBe(false);
  });

  it('finds missing required fields', () => {
    expect(
      findMissingFields({ name: 'Maya', email: '  ' }, ['name', 'email', 'password'])
    ).toEqual(['email', 'password']);
  });
});
