import { createContext, useContext, useState } from 'react';
import {
  DEMO_USER,
  INITIAL_DEMO_READINGS,
  formatDateISO,
} from '../data/demoData';

const SweetyContext = createContext(null);

export function SweetyProvider({ children }) {
  const [user, setUser] = useState(null);
  const [readings, setReadings] = useState(INITIAL_DEMO_READINGS);

  function login({ email }) {
    const cleanEmail = email.trim();
    const derivedName = cleanEmail === DEMO_USER.email
      ? DEMO_USER.fullName
      : cleanEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

    setUser({
      id: 1,
      fullName: derivedName || DEMO_USER.fullName,
      email: cleanEmail,
    });
  }

  function loginDemo() {
    setUser(DEMO_USER);
  }

  function signup({ fullName, email }) {
    setUser({
      id: 1,
      fullName: fullName.trim(),
      email: email.trim(),
    });
  }

  function logout() {
    setUser(null);
  }

  function addReading({ date, timeSlot, value }) {
    const newReading = {
      id: `r-${Date.now()}`,
      date: date || formatDateISO(new Date()),
      timeSlot,
      value: Number(value),
    };
    setReadings((prev) => [newReading, ...prev]);
    return newReading;
  }

  function updateReading(id, { date, timeSlot, value }) {
    setReadings((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, date, timeSlot, value: Number(value) }
          : item
      )
    );
  }

  function deleteReading(id) {
    setReadings((prev) => prev.filter((item) => item.id !== id));
  }

  function getReadingById(id) {
    return readings.find((item) => item.id === id) || null;
  }

  return (
    <SweetyContext.Provider
      value={{
        user,
        readings,
        login,
        loginDemo,
        signup,
        logout,
        addReading,
        updateReading,
        deleteReading,
        getReadingById,
      }}
    >
      {children}
    </SweetyContext.Provider>
  );
}

export function useSweety() {
  const ctx = useContext(SweetyContext);
  if (!ctx) {
    throw new Error('useSweety must be used within a SweetyProvider');
  }
  return ctx;
}
