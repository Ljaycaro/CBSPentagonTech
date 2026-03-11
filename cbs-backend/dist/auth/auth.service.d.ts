import { RegisterFacultyDTO, RegisterStudentDTO, LoginDTO } from "./auth.type";
/**
 * POST /auth/provision/student
 */
export declare function registerStudent(action_user_id: string, data: RegisterStudentDTO): Promise<{
    user: {
        user_id: string;
        school_id: string;
        username: string;
        email: string;
        role: string;
    };
    tempPassword: string;
}>;
/**
 * POST /auth/provision/faculty
 */
export declare function registerFaculty(action_user_id: string, data: RegisterFacultyDTO): Promise<{
    user: {
        user_id: string;
        school_id: string;
        username: string;
        email: string;
        role: string;
    };
    tempPassword: string;
}>;
export declare function login(data: LoginDTO): Promise<{
    token: string;
    expires_at: Date;
    must_change_password: boolean;
}>;
export declare function forgotPassword(data: {
    identifier: string;
}): Promise<{
    success: boolean;
    message: string;
} | {
    reset_token: string;
    expires_at: Date;
    success: boolean;
    message: string;
}>;
export declare function resetForgottenPassword(data: {
    token: string;
    new_password: string;
}): Promise<{
    success: boolean;
    message: string;
}>;
export declare function changePassword(data: {
    user_id: string;
    old_password: string;
    new_password: string;
}): Promise<{
    message: string;
}>;
export declare function logout(token: string): Promise<{
    success: boolean;
    message: string;
}>;
export declare function logoutAll(user_id: string): Promise<{
    success: boolean;
    message: string;
    sessions_revoked: number;
}>;
//# sourceMappingURL=auth.service.d.ts.map