"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFacultyProfile = getFacultyProfile;
const db_1 = __importDefault(require("../../db"));
async function getActorFaculty(actor_user_id) {
    const faculty = await (0, db_1.default)("tb_faculty as f")
        .join("tb_user as u", "f.user_id", "u.user_id")
        .join("tb_department as d", "f.department_id", "d.department_id")
        .where("f.user_id", actor_user_id)
        .select("f.faculty_id", "f.department_id", "u.user_id", "u.school_id", "u.username", "u.first_name", "u.last_name", "u.email", "u.profile_photo_url", "d.name as department_name", "d.abbreviation as department_abbreviation")
        .first();
    if (!faculty)
        throw new Error("Faculty profile not found");
    return faculty;
}
async function getFacultyProfile(actor_user_id) {
    const faculty = await getActorFaculty(actor_user_id);
    const attrs = await (0, db_1.default)("tb_user_attribute")
        .where({ user_id: faculty.user_id })
        .select("attribute_key", "attribute_value");
    const attributes = {};
    for (const attr of attrs) {
        attributes[attr.attribute_key] = attr.attribute_value;
    }
    const [pendingRow, upcomingRow, historyRow, sentFeedbackRow, receivedFeedbackRow, schedulesRow] = await Promise.all([
        (0, db_1.default)("tb_appointment")
            .where({ faculty_id: faculty.faculty_id, status: "pending" })
            .count({ total: "*" })
            .first(),
        (0, db_1.default)("tb_appointment")
            .where({ faculty_id: faculty.faculty_id })
            .whereIn("status", ["accepted", "confirmed"])
            .andWhere((qb) => {
            qb.where("date", ">", db_1.default.raw("CURDATE()"))
                .orWhere((sameDay) => {
                sameDay.where("date", db_1.default.raw("CURDATE()")).andWhere("time_start", ">=", db_1.default.raw("CURTIME()"));
            });
        })
            .count({ total: "*" })
            .first(),
        (0, db_1.default)("tb_appointment")
            .where({ faculty_id: faculty.faculty_id })
            .andWhere((qb) => {
            qb.where("date", "<", db_1.default.raw("CURDATE()"))
                .orWhereIn("status", ["completed", "finished", "rejected", "cancelled"]);
        })
            .count({ total: "*" })
            .first(),
        (0, db_1.default)("tb_feedback")
            .where({ sender_id: faculty.user_id })
            .count({ total: "*" })
            .first(),
        (0, db_1.default)("tb_feedback")
            .where({ receiver_id: faculty.user_id })
            .count({ total: "*" })
            .first(),
        (0, db_1.default)("tb_available_schedule")
            .where({ faculty_id: faculty.faculty_id })
            .count({ total: "*" })
            .first(),
    ]);
    return {
        faculty: {
            faculty_id: faculty.faculty_id,
            user_id: faculty.user_id,
            school_id: faculty.school_id,
            username: faculty.username,
            first_name: faculty.first_name,
            last_name: faculty.last_name,
            full_name: `${faculty.first_name} ${faculty.last_name}`,
            email: faculty.email,
            profile_photo_url: faculty.profile_photo_url,
            department: {
                department_id: faculty.department_id,
                name: faculty.department_name,
                abbreviation: faculty.department_abbreviation,
            },
        },
        attributes,
        counters: {
            pending_appointments: Number(pendingRow?.total ?? 0),
            upcoming_appointments: Number(upcomingRow?.total ?? 0),
            appointment_history: Number(historyRow?.total ?? 0),
            feedbacks_sent: Number(sentFeedbackRow?.total ?? 0),
            feedbacks_received: Number(receivedFeedbackRow?.total ?? 0),
            available_schedule_blocks: Number(schedulesRow?.total ?? 0),
        },
    };
}
//# sourceMappingURL=faculty.profile.service.js.map