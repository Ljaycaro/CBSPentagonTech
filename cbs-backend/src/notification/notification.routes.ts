import { FastifyInstance } from "fastify";
import {
  getNotifications,
  getUnreadNotifications,
  createNotificationHandler,
  markNotificationRead,
  clearNotifications,
} from "./notification.controller";
import { requireAuth } from "../auth/auth.middleware";

// Every route acts on the logged-in user's own notifications only.
export default async function notificationRoutes(app: FastifyInstance) {
  app.get("/notifications", { preHandler: requireAuth }, getNotifications);

  app.get("/notifications/unread", { preHandler: requireAuth }, getUnreadNotifications);

  app.post<{ Body: { affected_user?: string; message?: string; notification_type?: string } }>(
    "/notifications",
    { preHandler: requireAuth },
    createNotificationHandler
  );

  app.patch<{ Params: { notification_id: string } }>(
    "/notifications/:notification_id/read",
    { preHandler: requireAuth },
    markNotificationRead
  );

  app.delete("/notifications", { preHandler: requireAuth }, clearNotifications);
}
