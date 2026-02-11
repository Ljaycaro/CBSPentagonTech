export interface LoginDTO {
    email: string;
    password: string;
}

export interface RegisterDTO {
    username: string | undefined;
    email: string;
    password: string;
    name: string;
}