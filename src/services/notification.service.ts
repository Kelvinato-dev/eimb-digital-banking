import type { DbState } from "@/domain/types";
import { store } from "@/data/store";

export const notificationService = {
  forUser: (db: DbState, userId: string) => db.notifications.filter((n) => n.userId === userId),
  unreadCount: (db: DbState, userId: string) => db.notifications.filter((n) => n.userId === userId && !n.read).length,
  markRead(userId: string, id: string, read = true) {
    store.mutate((db) => {
      const n = db.notifications.find((x) => x.id === id && x.userId === userId);
      if (n) n.read = read;
    });
  },
  markAllRead(userId: string) {
    store.mutate((db) => db.notifications.forEach((n) => n.userId === userId && (n.read = true)));
  },
};
