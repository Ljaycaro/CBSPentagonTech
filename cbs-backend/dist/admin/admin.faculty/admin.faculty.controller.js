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
exports.listFaculty = listFaculty;
exports.facultyOverview = facultyOverview;
exports.removeFaculty = removeFaculty;
const S = __importStar(require("./admin.faculty.service"));
async function listFaculty(req, reply) {
    const actor_user_id = req.user.user_id;
    const { search = "", page = "1", limit = "20", total = 0 } = req.query ?? {};
    const result = await S.listFaculty(actor_user_id, {
        search: String(search),
        page: Math.max(1, parseInt(page, 10) || 1),
        limit: Math.min(100, Math.max(1, parseInt(limit, 10) || 20)),
        total: Math.max(0, total)
    });
    return reply.send(result);
}
async function facultyOverview(req, reply) {
    const actor_user_id = req.user.user_id;
    const faculty_id = req.params.faculty_id;
    const { month } = req.query ?? {};
    const result = await S.getFacultyOverview(actor_user_id, faculty_id, month ? String(month) : undefined);
    return reply.send(result);
}
async function removeFaculty(req, reply) {
    const actor_user_id = req.user.user_id;
    const { faculty_id } = req.params;
    const confirm = Boolean(req.body?.confirm);
    if (!confirm) {
        return reply.status(400).send({ error: "Confirmation required to remove faculty" });
    }
    const result = await S.removeFaculty(actor_user_id, faculty_id);
    return reply.send({ result });
}
//# sourceMappingURL=admin.faculty.controller.js.map