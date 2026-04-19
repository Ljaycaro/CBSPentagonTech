import * as AuthService from "./auth.service";
export async function login(req, reply) {
    try {
        const result = await AuthService.login(req.body);
        return reply.send(result);
    }
    catch (err) {
        return reply.status(401).send({ error: err.message });
    }
}
export async function regiterStudent(req, reply) {
    try {
        const actor = req.user?.user_id;
        const result = await AuthService.registerStudent(actor, req.body);
        return reply.status(201).send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function registerFaculty(req, reply) {
    try {
        const actor = req.user?.user_id;
        const result = await AuthService.registerFaculty(actor, req.body);
        return reply.status(201).send(result);
    }
    catch (e) {
        return reply.status(400).send({ error: e.message });
    }
}
export async function changePassword(req, reply) {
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
export async function forgotPassword(req, reply) {
    try {
        const result = await AuthService.forgotPassword(req.body);
        return reply.send(result);
    }
    catch (err) {
        return reply.status(400).send({ error: err.message });
    }
}
export async function resetForgottenPassword(req, reply) {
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
export async function logout(req, reply) {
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
export async function logoutSafe(req, reply) {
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
export async function logoutAll(req, reply) {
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
export async function getLoggedInUserInfo(req, reply) {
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