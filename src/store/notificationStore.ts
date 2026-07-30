import { create } from "zustand";

export interface ClientNotification {
  id: string;
  type: "INFO" | "SUCCESS" | "ERROR" | "ACTION";
  message: string;
  requestId?: string;
  action?: "approve" | "reject" | "sendBack";
  readAt: string | null;
  createdAt: string;
}

interface NotificationState {
  notifications: ClientNotification[];
  setNotifications: (notifications: ClientNotification[]) => void;
  markRead: (id: string) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  setNotifications: (notifications) => set({ notifications }),
  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, readAt: new Date().toISOString() } : n
      ),
    })),
}));
