"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const db_1 = __importDefault(require("./db"));
const auth_routes_1 = __importDefault(require("./auth/auth.routes"));
const admin_faculty_routes_1 = __importDefault(require("./admin/admin.faculty/admin.faculty.routes"));
const admin_dashboard_routes_1 = __importDefault(require("./admin/admin.dashboard/admin.dashboard.routes"));
const admin_student_routes_1 = __importDefault(require("./admin/admin.student/admin.student.routes"));
const admin_feedback_routes_1 = __importDefault(require("./admin/admin.feedback/admin.feedback.routes"));
const admin_booking_routes_1 = __importDefault(require("./admin/admin.booking/admin.booking.routes"));
const faculty_appointment_routes_1 = __importDefault(require("./faculty/faculty.appointment/faculty.appointment.routes"));
const faculty_feedback_routes_1 = __importDefault(require("./faculty/faculty.feedback/faculty.feedback.routes"));
const faculty_profile_routes_1 = __importDefault(require("./faculty/faculty.profile/faculty.profile.routes"));
const student_faculty_routes_1 = __importDefault(require("./student/student.faculty/student.faculty.routes"));
const student_appointment_routes_1 = __importDefault(require("./student/student.appointment/student.appointment.routes"));
const student_feedback_routes_1 = __importDefault(require("./student/student.feedback/student.feedback.routes"));
const student_profile_routes_1 = __importDefault(require("./student/student.profile/student.profile.routes"));
const fastify = (0, fastify_1.default)({ logger: true });
fastify.get("/health/db", async (_req, reply) => {
    try {
        await db_1.default.raw("SELECT 1");
        return reply.send({ ok: true, db: "connected" });
    }
    catch (e) {
        return reply.status(500).send({ ok: false, db: "down", error: e.message });
    }
});
fastify.register(admin_booking_routes_1.default, { prefix: "/admin" });
fastify.register(admin_feedback_routes_1.default, { prefix: "/admin" });
fastify.register(admin_student_routes_1.default, { prefix: "/admin" });
fastify.register(admin_faculty_routes_1.default, { prefix: "/admin" });
fastify.register(admin_dashboard_routes_1.default, { prefix: "/admin" });
fastify.register(faculty_appointment_routes_1.default, { prefix: "/faculty" });
fastify.register(faculty_feedback_routes_1.default, { prefix: "/faculty" });
fastify.register(faculty_profile_routes_1.default, { prefix: "/faculty" });
fastify.register(student_faculty_routes_1.default, { prefix: "/student" });
fastify.register(student_appointment_routes_1.default, { prefix: "/student" });
fastify.register(student_feedback_routes_1.default, { prefix: "/student" });
fastify.register(student_profile_routes_1.default, { prefix: "/student" });
fastify.register(auth_routes_1.default, { prefix: "/auth" });
async function start() {
    try {
        await fastify.register(cors_1.default, {
            origin: "http://localhost:5173",
            credentials: true,
        });
        await db_1.default.raw("SELECT 1");
        fastify.log.info("Database connected");
        await fastify.listen({ port: 3000, host: "0.0.0.0" });
    }
    catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}
start();
//# sourceMappingURL=server.js.map