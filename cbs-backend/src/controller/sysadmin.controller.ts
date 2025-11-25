import { FastifyReply, FastifyRequest } from "fastify";
import {credentialsExist, createUser, loginUser, logoutUser} from '../utils/auth.util';
import { createAuthToken, validateAuthToken } from "../utils/authtoken.util";
import bcrypt from 'bcrypt'
import { tbUser } from "../db";
import { USER_NOT_EXIST, WRONG_PASSWORD } from "../errors/errorlist";
import { stat } from "fs";

interface ISignUpDTO{
    username : string,
    password : string,
    email : string
}

export const SysAdminController = {
    loginPage : (request : FastifyRequest, reply : FastifyReply) => {
        return {
            message : "Login Page"
        }
    },
    login: async (request: FastifyRequest, reply: FastifyReply) => {
        const { username, password } = request.body as { username: string; password: string };

        try{
            const authedUser = await loginUser(username, password);

            return {
                status : 200,
                user : authedUser,
                message : ['Logged in successfully!']
            }
        }catch( e : any){
            return {
                status : 400,
                message : [e.message]
            }
        }
    },
    signUp : async (request : FastifyRequest, reply : FastifyReply) => {

        const {username, email, password} = request.body as ISignUpDTO;

        //clean & validate inputs

        //Check whether account already exists
        const accountStatus = await credentialsExist(username, email);

        if(accountStatus.exists){
            return {
                status : 409,
                message : accountStatus.message
            }
        }

        //put in a try catch, to catch error during createUser, and createAuthToken
        try{
            //create account 
            await createUser(username, email, password);
            const authedUser = await loginUser(username, password);

            
            return {
                status : 200,
                user : authedUser,
                message : ['Account created successfully!']
            }
            
        }catch( e : any){
            return {
                    status : 500,
                    message : [e.message],
                    info : e
            }
            
        }
    },
    getUser : async (req : FastifyRequest, rep : FastifyReply) => {
        const {_token} = req.body as {_token : string};

        
        const authedUser = await validateAuthToken(_token);

        //if user is not authenticated, logout in the client instead
        if(!authedUser) return logoutUser();
        
        return {
            status : 200,
            user : authedUser
        }
    }
}

