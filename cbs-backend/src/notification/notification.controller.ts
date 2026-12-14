import { FastifyRequest, FastifyReply } from "fastify";
import {
  createNotification,
  getUserNotifications,
  markAsRead,
  clearUserNotifications,
  NOTIFICATION_TYPES,
  NotificationType,
} from "./notification.services";
import { badRequest, notFound, sendError } from "../utils/http-error";

// GET /api/notifications — the current user's notifications (polled by the admin web)
export async function getNotifications(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    return reply.send(getUserNotifications(actor.user_id));
  } catch (err) {
    return sendError(reply, err);
  }
}

// GET /api/notifications/unread — only the current user's unread notifications
export async function getUnreadNotifications(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    return reply.send(getUserNotifications(actor.user_id, { unreadOnly: true }));
  } catch (err) {
    return sendError(reply, err);
  }
}

// POST /api/notifications — send a notification to another user.
// The sender is always the logged-in user; it can no longer be spoofed via the body.
export async function createNotificationHandler(
  req: FastifyRequest<{ Body: { affected_user?: string; message?: string; notification_type?: string } }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    const body = req.body ?? {};

    const affected_user = String(body.affected_user ?? "").trim();
    const message = String(body.message ?? "").trim();
    const notification_type = String(body.notification_type ?? "system") as NotificationType;

    if (!affected_user) throw badRequest("affected_user is required");
    if (!message) throw badRequest("message is required");
    if (!NOTIFICATION_TYPES.has(notification_type)) {
      throw badRequest("notification_type must be booking, feedback, or system");
    }

    const notif = createNotification({
      affected_user,
      actor_id: actor.user_id,
      message,
      notification_type,
    });

    return reply.status(201).send(notif);
  } catch (err) {
    return sendError(reply, err);
  }
}

// PATCH /api/notifications/:notification_id/read — mark one of your own notifications as read
export async function markNotificationRead(
  req: FastifyRequest<{ Params: { notification_id: string } }>,
  reply: FastifyReply
) {
  try {
    const actor = (req as any).user;
    try {
      return reply.send(markAsRead(req.params.notification_id, actor.user_id));
    } catch {
      throw notFound("Notification not found");
    }
  } catch (err) {
    return sendError(reply, err);
  }
}

// DELETE /api/notifications — clear the current user's notifications
export async function clearNotifications(req: FastifyRequest, reply: FastifyReply) {
  try {
    const actor = (req as any).user;
    return reply.send(clearUserNotifications(actor.user_id));
  } catch (err) {
    return sendError(reply, err);
  }
}
