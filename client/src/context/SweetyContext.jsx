import { createContext, useCallback, useContext, useEffect, useState } from 'react';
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

function normalizeReading(apiReading) {
  return {
    id: apiReading.id,
    date: apiReading.readingDate,
    timeSlot: apiReading.timeSlot,
    value: apiReading.value,
    createdAt: apiReading.createdAt,
    updatedAt: apiReading.updatedAt,
  };
}

export function SweetyProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));
  const [readings, setReadings] = useState([]);
  const [readingsLoading, setReadingsLoading] = useState(false);
  const [readingsError, setReadingsError] = useState('');

  const fetchReadings = useCallback(async (date) => {
    setReadingsLoading(true);
    setReadingsError('');
    try {
      const query = date ? `?date=${encodeURIComponent(date)}` : '';
      const data = await apiRequest(`/api/readings${query}`);
      const normalized = (data.readings || []).map(normalizeReading);
      if (!date) {
        setReadings(normalized);
      }
      return normalized;
    } catch (err) {
      setReadingsError(err.message || 'Unable to load your readings.');
      throw err;
    } finally {
      setReadingsLoading(false);
    }
  }, []);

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
          setReadings([]);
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

  useEffect(() => {
    if (!user) {
      setReadings([]);
      setReadingsError('');
      return;
    }

    fetchReadings().catch(() => {});
  }, [user, fetchReadings]);

  async function login({ email, password }) {
    setReadings([]);
    setReadingsError('');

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
    setReadings([]);
    setReadingsError('');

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
    setReadings([]);
    setReadingsError('');
  }

  async function addReading({ date, timeSlot, value }) {
    const data = await apiRequest('/api/readings', {
      method: 'POST',
      body: JSON.stringify({
        reading_date: date,
        time_slot: timeSlot,
        value: Number(value),
      }),
    });

    const created = normalizeReading(data.reading);
    await fetchReadings();
    return created;
  }

  async function updateReading(id, { date, timeSlot, value }) {
    const data = await apiRequest(`/api/readings/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        reading_date: date,
        time_slot: timeSlot,
        value: Number(value),
      }),
    });

    const updated = normalizeReading(data.reading);
    await fetchReadings();
    return updated;
  }

  async function deleteReading(id) {
    await apiRequest(`/api/readings/${id}`, {
      method: 'DELETE',
    });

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
        readingsLoading,
        readingsError,
        fetchReadings,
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
