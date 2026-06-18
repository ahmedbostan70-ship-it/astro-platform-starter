import { useState, useCallback, useEffect } from 'react';

const STORAGE_KEY = 'pdf-master-pro-usage';

interface UsageRecord {
  date: string; // YYYY-MM-DD
  count: number;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadUsage(): UsageRecord {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { date: getTodayKey(), count: 0 };
}

function saveUsage(record: UsageRecord) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
}

export function useRateLimit(maxPerDay: number) {
  const [usage, setUsage] = useState<UsageRecord>(loadUsage);

  // Reset if day changed
  useEffect(() => {
    const today = getTodayKey();
    if (usage.date !== today) {
      const fresh = { date: today, count: 0 };
      setUsage(fresh);
      saveUsage(fresh);
    }
  }, [usage.date]);

  const remaining = Math.max(0, maxPerDay - usage.count);
  const isLimitReached = remaining <= 0;

  const incrementUsage = useCallback(() => {
    const today = getTodayKey();
    const updated = {
      date: today,
      count: usage.date === today ? usage.count + 1 : 1,
    };
    setUsage(updated);
    saveUsage(updated);
  }, [usage]);

  return { remaining, isLimitReached, incrementUsage };
}