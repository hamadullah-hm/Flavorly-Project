import { createContext, useContext, useEffect, useState } from 'react';
import { RECENT_ACTIVITY } from '../data/recipes';
import { loadFromStorage, saveToStorage } from '../utils/storage';

const STORAGE_KEY = 'flavorly_activity';
const ActivityContext = createContext(null);

export function ActivityProvider({ children }) {
  const [activities, setActivities] = useState(() =>
    loadFromStorage(STORAGE_KEY, RECENT_ACTIVITY)
  );

  useEffect(() => {
    saveToStorage(STORAGE_KEY, activities);
  }, [activities]);

  const logActivity = (text) => {
    const newEntry = {
      id: `act-${Date.now()}`,
      text,
      time: 'Just now',
    };
    setActivities((prev) => [newEntry, ...prev].slice(0, 12));
  };

  return (
    <ActivityContext.Provider value={{ activities, logActivity }}>
      {children}
    </ActivityContext.Provider>
  );
}

export function useActivity() {
  const context = useContext(ActivityContext);
  if (!context) {
    throw new Error('useActivity must be used inside ActivityProvider');
  }
  return context;
}
