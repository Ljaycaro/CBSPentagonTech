"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.listPendingAppointments = listPendingAppointments;
exports.listUpcomingAppointments = listUpcomingAppointments;
exports.listAppointmentHistory = listAppointmentHistory;
exports.getCalendarAppointments = getCalendarAppointments;
exports.getAppointmentDetail = getAppointmentDetail;
exports.reviewAppointment = reviewAppointment;
exports.updateAppointmentPriority = updateAppointmentPriority;
const S = __importStar(require("./faculty.appointment.service"));
async function listPendingAppointments(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listPendingAppointments(actor.user_id, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function listUpcomingAppointments(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listUpcomingAppointments(actor.user_id, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function listAppointmentHistory(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listAppointmentHistory(actor.user_id, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function getCalendarAppointments(req, reply) {
    try {
        const actor = req.user;
        const result = await S.getCalendarAppointments(actor.user_id, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function getAppointmentDetail(req, reply) {
    try {
        const actor = req.user;
        const result = await S.getAppointmentDetail(actor.user_id, req.params.appointment_id);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function reviewAppointment(req, reply) {
    try {
        const actor = req.user;
        const result = await S.reviewAppointment(actor.user_id, req.params.appointment_id, req.body);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function updateAppointmentPriority(req, reply) {
    try {
        const actor = req.user;
        const result = await S.updateAppointmentPriority(actor.user_id, req.params.appointment_id, req.body);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
//# sourceMappingURL=faculty.appointment.controller.js.map