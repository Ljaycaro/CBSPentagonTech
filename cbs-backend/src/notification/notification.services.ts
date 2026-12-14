import { v4 as uuidv4 } from "uuid";

export type NotificationStatus = "unread" | "read";
export type NotificationType = "booking" | "feedback" | "system";

export interface Notification {
  notification_id: string;
  affected_user: string; // who receives it
  actor_id: string;      // who triggered it
  status: NotificationStatus;
  message: string;
  notification_type: NotificationType;
  created_at: Date;
}

export const NOTIFICATION_TYPES: ReadonlySet<NotificationType> = new Set(["booking", "feedback", "system"]);

// In-memory store.
// NOTE: notifications are lost when the server restarts and are not shared
// between multiple server instances. Move to a database table before scaling out.
const notifications: Notification[] = [];

export function createNotification(data: {
  affected_user: string;
  actor_id: string;
  message: string;
  notification_type: NotificationType;
}) {
  const notif: Notification = {
    notification_id: uuidv4(),
    affected_user: data.affected_user,
    actor_id: data.actor_id,
    message: data.message,
    notification_type: data.notification_type,
    status: "unread",
    created_at: new Date(),
  };

  notifications.push(notif);
  return notif;
}

export function getUserNotifications(user_id: string, opts: { unreadOnly?: boolean } = {}) {
  return notifications
    .filter(n => n.affected_user === user_id && (!opts.unreadOnly || n.status === "unread"))
    .sort((a, b) => b.created_at.getTime() - a.created_at.getTime());
}

/** Marks a notification as read. Only its recipient may do this. */
export function markAsRead(notification_id: string, user_id: string) {
  const notif = notifications.find(
    n => n.notification_id === notification_id && n.affected_user === user_id
  );
  // Same error whether it doesn't exist or belongs to someone else, so ids can't be probed.
  if (!notif) throw new Error("Notification not found");

  notif.status = "read";
  return notif;
}

export function clearUserNotifications(user_id: string) {
  for (let i = notifications.length - 1; i >= 0; i--) {
    if (notifications[i].affected_user === user_id) {
      notifications.splice(i, 1);
    }
  }

  return { message: "Notifications cleared" };
}