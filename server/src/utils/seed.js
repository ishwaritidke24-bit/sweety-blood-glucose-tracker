require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('../config/db');

const DEMO_ACCOUNT = {
  name: 'Maya Patel',
  email: 'maya.patel@sweety.demo',
  // Assessment-only demo password; hashed with bcrypt before storage
  password: 'SweetyDemo123',
};

function dateOffsetISO(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function prevMonthISO(dayOfMonth) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(dayOfMonth, maxDay));
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildDemoReadings() {
  return [
    // Today (3 of 4 slots so dashboard shows both recorded & empty state)
    { date: dateOffsetISO(0), slot: 'morning', value: 106 },
    { date: dateOffsetISO(0), slot: 'after_breakfast', value: 142 },
    { date: dateOffsetISO(0), slot: 'after_lunch', value: 158 },

    // Yesterday (all 4 slots)
    { date: dateOffsetISO(-1), slot: 'morning', value: 112 },
    { date: dateOffsetISO(-1), slot: 'after_breakfast', value: 149 },
    { date: dateOffsetISO(-1), slot: 'after_lunch', value: 164 },
    { date: dateOffsetISO(-1), slot: 'after_dinner', value: 186 },

    // 2 days ago
    { date: dateOffsetISO(-2), slot: 'morning', value: 98 },
    { date: dateOffsetISO(-2), slot: 'after_breakfast', value: 134 },
    { date: dateOffsetISO(-2), slot: 'after_dinner', value: 151 },

    // Previous calendar month (for Previous-month report)
    { date: prevMonthISO(4), slot: 'morning', value: 121 },
    { date: prevMonthISO(4), slot: 'after_breakfast', value: 166 },
    { date: prevMonthISO(12), slot: 'morning', value: 115 },
    { date: prevMonthISO(12), slot: 'after_lunch', value: 188 },
    { date: prevMonthISO(20), slot: 'after_dinner', value: 172 },
  ];
}

async function seed() {
  if (process.env.NODE_ENV === 'test') {
    throw new Error('Refusing to run main database seed while NODE_ENV=test.');
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
  const passwordHash = await bcrypt.hash(DEMO_ACCOUNT.password, saltRounds);

  // Insert demo user only if email does not already exist
  const insertUserRes = await db.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [DEMO_ACCOUNT.name, DEMO_ACCOUNT.email, passwordHash]
  );

  let userId = insertUserRes.rows[0]?.id;
  const userCreated = Boolean(userId);

  if (!userId) {
    const existingRes = await db.query(
      'SELECT id FROM users WHERE email = $1',
      [DEMO_ACCOUNT.email]
    );
    userId = existingRes.rows[0].id;
  }

  const readings = buildDemoReadings();
  let insertedReadings = 0;

  for (const item of readings) {
    const res = await db.query(
      `INSERT INTO glucose_readings (user_id, reading_date, time_slot, value)
       SELECT $1, $2::date, $3::varchar, $4::int
       WHERE NOT EXISTS (
         SELECT 1
           FROM glucose_readings
          WHERE user_id = $1
            AND reading_date = $2::date
            AND time_slot = $3::varchar
       )`,
      [userId, item.date, item.slot, item.value]
    );
    insertedReadings += res.rowCount;
  }

  console.log('Sweety seed complete.');
  console.log(
    userCreated
      ? `Created assessment demo user: ${DEMO_ACCOUNT.email}`
      : `Assessment demo user already exists (preserved): ${DEMO_ACCOUNT.email}`
  );
  console.log(`Inserted ${insertedReadings} new glucose readings (duplicates skipped).`);
  console.log('Assessment-only demo login credentials:');
  console.log(`  Email:    ${DEMO_ACCOUNT.email}`);
  console.log(`  Password: ${DEMO_ACCOUNT.password}`);
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.closePool();
  });
