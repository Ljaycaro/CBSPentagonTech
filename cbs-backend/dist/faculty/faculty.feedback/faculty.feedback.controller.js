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
exports.createAppointmentFeedback = createAppointmentFeedback;
exports.listFacultyFeedbacks = listFacultyFeedbacks;
exports.listReceivedFeedbacks = listReceivedFeedbacks;
exports.getFacultyFeedbackDetail = getFacultyFeedbackDetail;
const S = __importStar(require("./faculty.feedback.service"));
async function createAppointmentFeedback(req, reply) {
    try {
        const actor = req.user;
        const result = await S.createAppointmentFeedback(actor.user_id, req.params.appointment_id, req.body);
        return reply.status(201).send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function listFacultyFeedbacks(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listFacultyFeedbacks(actor.user_id, req.query);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function listReceivedFeedbacks(req, reply) {
    try {
        const actor = req.user;
        const result = await S.listFacultyFeedbacks(actor.user_id, req.query, "received");
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function getFacultyFeedbackDetail(req, reply) {
    try {
        const actor = req.user;
        const result = await S.getFacultyFeedbackDetail(actor.user_id, req.params.feedback_id);
        return reply.send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
//# sourceMappingURL=faculty.feedback.controller.js.map