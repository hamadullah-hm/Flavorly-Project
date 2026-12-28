import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { RECENT_ACTIVITY } from '../data/recipes';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import { supabase } from '../services/supabase';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'flavorly_activity';
const ActivityContext = createContext(null);

function formatTimestamp(iso) {
  if (!iso) return 'Just now';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function ActivityProvider({ children }) {
  const { user } = useAuth();
  const [activities, setActivities] = useState(() =>
    loadFromStorage(STORAGE_KEY, RECENT_ACTIVITY)
  );

  useEffect(() => {
    if (!user || !supabase) {
      setActivities(loadFromStorage(STORAGE_KEY, RECENT_ACTIVITY));
      return undefined;
    }

    let active = true;
    supabase
      .from('activity_logs')
      .select('id, text, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(12)
      .then(({ data, error }) => {
        if (!active || error) return;
        setActivities(
          (data || []).map((row) => ({
            id: row.id,
            text: row.text,
            time: formatTimestamp(row.created_at),
          }))
        );
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      saveToStorage(STORAGE_KEY, activities);
    }
  }, [activities, user]);

  const logActivity = useCallback(
    async (text) => {
      const optimistic = {
        id: `act-${Date.now()}`,
        text,
        time: 'Just now',
      };
      setActivities((prev) => [optimistic, ...prev].slice(0, 12));

      if (user && supabase) {
        const { data } = await supabase
          .from('activity_logs')
          .insert({ user_id: user.id, text })
          .select('id, text, created_at')
          .single();

        if (data) {
          setActivities((prev) =>
            prev.map((item) =>
              item.id === optimistic.id
                ? { id: data.id, text: data.text, time: 'Just now' }
                : item
            )
          );
        }
      }
    },
    [user]
  );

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
