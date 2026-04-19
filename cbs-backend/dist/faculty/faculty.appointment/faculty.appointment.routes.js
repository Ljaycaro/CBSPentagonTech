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
exports.default = facultyAppointmentRoutes;
const auth_middleware_1 = require("../../auth/auth.middleware");
const C = __importStar(require("./faculty.appointment.controller"));
async function facultyAppointmentRoutes(fastify) {
    fastify.get("/appointments/pending", { preHandler: [auth_middleware_1.requireAuth, (0, auth_middleware_1.requirePermission)("faculty:appointments:view")] }, C.listPendingAppointments);
    fastify.get("/appointments/upcoming", { preHandler: [auth_middleware_1.requireAuth, (0, auth_middleware_1.requirePermission)("faculty:appointments:view")] }, C.listUpcomingAppointments);
    fastify.get("/appointments/history", { preHandler: [auth_middleware_1.requireAuth, (0, auth_middleware_1.requirePermission)("faculty:appointments:view")] }, C.listAppointmentHistory);
    fastify.get("/appointments/calendar", { preHandler: [auth_middleware_1.requireAuth, (0, auth_middleware_1.requirePermission)("faculty:appointments:view")] }, C.getCalendarAppointments);
    fastify.get("/appointments/:appointment_id", { preHandler: [auth_middleware_1.requireAuth, (0, auth_middleware_1.requirePermission)("faculty:appointments:view")] }, C.getAppointmentDetail);
    fastify.patch("/appointments/:appointment_id/status", { preHandler: [auth_middleware_1.requireAuth, (0, auth_middleware_1.requirePermission)("faculty:appointments:manage")] }, C.reviewAppointment);
    fastify.patch("/appointments/:appointment_id/priority", { preHandler: [auth_middleware_1.requireAuth, (0, auth_middleware_1.requirePermission)("faculty:appointments:manage")] }, C.updateAppointmentPriority);
}
//# sourceMappingURL=faculty.appointment.routes.js.map