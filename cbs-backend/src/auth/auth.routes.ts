import { FastifyInstance } from "fastify";;
import { login, register} from "./auth.controller";

export async function authRoutes(app: FastifyInstance){
    app.post("/login", login);  
    app.post("/register", register);
}

