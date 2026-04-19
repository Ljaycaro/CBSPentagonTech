import { FastifyRequest, FastifyReply } from "fastify";
import {
  createNotification,
  getUserNotifications,
  markAsRead,
  clearUserNotifications
} from "./notification.services";

// GET notifications (polling)
export async function getNotifications(req: FastifyRequest, reply: FastifyReply) {
  try {
    const { user_id } = req.query as { user_id: string };

    if (!user_id) throw new Error("user_id is required");

    const data = getUserNotifications(user_id);
    return reply.send(data);
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}

// POST create notification (used internally)
export async function createNotificationHandler(req: FastifyRequest, reply: FastifyReply) {
  try {
    const body = req.body as any;

    const notif = createNotification({
      affected_user: body.affected_user,
      actor_id: body.actor_id,
      message: body.message,
      notification_type: body.notification_type,
    });

    return reply.send(notif);
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}

// PATCH mark as read
export async function markNotificationRead(req: FastifyRequest, reply: FastifyReply) {
  try {
    const { id } = req.params as { id: string };

    const notif = markAsRead(id);
    return reply.send(notif);
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}

// DELETE clear notifications
export async function clearNotifications(req: FastifyRequest, reply: FastifyReply) {
  try {
    const { user_id } = req.query as { user_id: string };

    const result = clearUserNotifications(user_id);
    return reply.send(result);
  } catch (err: any) {
    return reply.status(400).send({ error: err.message });
  }
}