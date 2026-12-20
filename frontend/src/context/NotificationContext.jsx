import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { notificationService } from '../services/notificationService.js';
import { useAuth } from '../hooks/useAuth.js';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const [listRes, count] = await Promise.all([
        notificationService.list({ limit: 15 }),
        notificationService.getUnreadCount(),
      ]);
      setNotifications(listRes.data || []);
      setUnreadCount(count || 0);
    } catch {
      // Ignore transient polling failures
    }
  }, [user]);

  useEffect(() => {
    refreshNotifications();
    if (!user) return undefined;
    const timer = setInterval(refreshNotifications, 30000);
    return () => clearInterval(timer);
  }, [user, refreshNotifications]);

  const markRead = async (id) => {
    await notificationService.markRead(id);
    await refreshNotifications();
  };

  const markAllRead = async () => {
    await notificationService.markAllRead();
    await refreshNotifications();
  };

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, refreshNotifications, markRead, markAllRead }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
