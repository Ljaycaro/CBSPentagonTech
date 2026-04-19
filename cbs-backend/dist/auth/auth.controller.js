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
exports.login = login;
exports.regiterStudent = regiterStudent;
exports.registerFaculty = registerFaculty;
exports.changePassword = changePassword;
exports.forgotPassword = forgotPassword;
exports.resetForgottenPassword = resetForgottenPassword;
exports.logout = logout;
exports.logoutSafe = logoutSafe;
exports.logoutAll = logoutAll;
exports.getLoggedInUserInfo = getLoggedInUserInfo;
const AuthService = __importStar(require("./auth.service"));
async function login(req, reply) {
    try {
        const result = await AuthService.login(req.body);
        return reply.send(result);
    }
    catch (err) {
        return reply.status(401).send({ error: err.message });
    }
}
async function regiterStudent(req, reply) {
    try {
        const actor = req.user?.user_id;
        const result = await AuthService.registerStudent(actor, req.body);
        return reply.status(201).send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function registerFaculty(req, reply) {
    try {
        const actor = req.user?.user_id;
        const result = await AuthService.registerFaculty(actor, req.body);
        return reply.status(201).send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
async function changePassword(req, reply) {
    try {
        const user_id = req.user?.user_id;
        if (!user_id)
            return reply.status(401).send({ error: "Unauthorized" });
        const result = await AuthService.changePassword({
            user_id,
            old_password: req.body.old_password,
            new_password: req.body.new_password,
        });
        return reply.send(result); // or { success: true }
    }
    catch (err) {
        return reply.status(400).send({ error: err.message });
    }
}
async function forgotPassword(req, reply) {
    try {
        const result = await AuthService.forgotPassword(req.body);
        return reply.send(result);
    }
    catch (err) {
        return reply.status(400).send({ error: err.message });
    }
}
async function resetForgottenPassword(req, reply) {
    try {
        const result = await AuthService.resetForgottenPassword(req.body);
        return reply.send(result);
    }
    catch (err) {
        return reply.status(400).send({ error: err.message });
    }
}
/**
 * This code is okay but can be exploited.
 * If someone else knows the token, they can log out the user without their consent.
 * We can directly logout the user that requested this action, without needing the token from the request header.
 */
async function logout(req, reply) {
    try {
        const token = req.auth?.token;
        if (!token)
            return reply.status(401).send({ error: "Unauthorized" });
        const result = await AuthService.logout(token);
        return reply.send(result);
    }
    catch (err) {
        return reply.status(400).send({ error: err.message });
    }
}
async function logoutSafe(req, reply) {
    try {
        const { token } = req.auth;
        if (!token) {
            return reply.status(401).send({ error: "You are trying to access a protected route without a valid token." });
        }
        const result = await AuthService.logout(token);
        return reply.send(result);
    }
    catch (err) {
        return reply.status(400).send({ error: err.message });
    }
}
async function logoutAll(req, reply) {
    try {
        const user_id = req.user?.user_id;
        if (!user_id)
            return reply.status(401).send({ error: "Unauthorized" });
        const result = await AuthService.logoutAll(user_id);
        return reply.send(result);
    }
    catch (err) {
        return reply.status(400).send({ error: err.message });
    }
}
async function getLoggedInUserInfo(req, reply) {
    try {
        const user = req.user;
        if (!user) {
            return reply.status(401).send({ error: "Unauthorized" });
        }
        return reply.send({
            user,
        });
    }
    catch (err) {
        return reply.status(400).send({ error: err.message });
    }
}
//# sourceMappingURL=auth.controller.js.map