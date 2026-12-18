import { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_DEMO_READINGS,
  formatDateISO,
} from '../data/demoData';
import {
  apiRequest,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../utils/api';

const SweetyContext = createContext(null);

function normalizeUser(apiUser) {
  if (!apiUser) return null;
  return {
    id: apiUser.id,
    name: apiUser.name,
    fullName: apiUser.name,
    email: apiUser.email,
  };
}

export function SweetyProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));
  const [readings, setReadings] = useState(INITIAL_DEMO_READINGS);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    apiRequest('/api/auth/me')
      .then((data) => {
        if (isMounted) {
          setUser(normalizeUser(data.user));
        }
      })
      .catch(() => {
        clearStoredToken();
        if (isMounted) {
          setUser(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setAuthLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function login({ email, password }) {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim(), password }),
    });

    setStoredToken(data.token);
    const normalized = normalizeUser(data.user);
    setUser(normalized);
    return normalized;
  }

  async function signup({ fullName, email, password }) {
    const data = await apiRequest('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name: fullName.trim(),
        email: email.trim(),
        password,
      }),
    });

    setStoredToken(data.token);
    const normalized = normalizeUser(data.user);
    setUser(normalized);
    return normalized;
  }

  function logout() {
    clearStoredToken();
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
        authLoading,
        readings,
        login,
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
