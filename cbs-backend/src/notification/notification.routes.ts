import { FastifyInstance } from "fastify";
import {
  getNotifications,
  createNotificationHandler,
  markNotificationRead,
  clearNotifications
} from "./notification.controller";
import { requireAuth } from "../auth/auth.middleware" // adjust path

export default async function notificationRoutes(app: FastifyInstance) {

  app.get("/notifications", {
    preHandler: requireAuth,
    handler: getNotifications,
  });
  app.post("/notifications", {
    preHandler: requireAuth,
    handler: createNotificationHandler,
  });
  app.get("/notifications/unread", {
    preHandler: requireAuth,
    handler: markNotificationRead,
  });

  app.delete("/notifications/:notification_id/read", {
    preHandler: requireAuth,
    handler: clearNotifications,
  });
}