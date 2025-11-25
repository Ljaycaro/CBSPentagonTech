import db, { tbAuthToken, tbUser, UserModel } from "../db";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import { EMAIL_EXIST, INVALID_EMAIL, PASSWORD_TOO_SHORT, USER_EXIST, USER_NOT_EXIST, USERNAME_EXIST, USERNAME_TOO_SHORT, WRONG_PASSWORD } from "../errors/errorlist";
import { createAuthToken } from "./authtoken.util";

export interface IAuthedUserDTO extends UserModel{
    _token : string,
    _role : string[]
}

export const loginUser = async (username : string, password : string) : Promise<IAuthedUserDTO | undefined> => {
    try{
        //check if account exists
        const user_record = await tbUser().where('username', username).first();
        
        if(!user_record) throw new Error(USER_NOT_EXIST);

        const validPassword = await bcrypt.compare(password, user_record!.password_hash!)

        if(!validPassword) throw new Error(WRONG_PASSWORD);

        const authToken = await createAuthToken(user_record.id!);

        const authedUser : IAuthedUserDTO = {
            _token: authToken!.token,
            _role: ['student'],
            username: user_record.username,
            email: user_record.email,
        }

        return authedUser;
    }catch(e : any){
        console.error(e);
    }
}

export const logoutUser = () => {

    return {
        status : 200,
        shouldLogout : true
    }
    
}



export const createUser = async (username : string, email : string, password : string) => {
    if(username.length < 3) throw new Error(USERNAME_TOO_SHORT);
    if(email.length < 0) throw new Error(INVALID_EMAIL); //ADD EMAIL IS INVALID
    if(password.length < 8) throw new Error(PASSWORD_TOO_SHORT);

    const user_row_id = uuidv4();

    await tbUser().insert({
        id: user_row_id, // generate UUID
        username: username,
        email: email,
        password_hash : await bcrypt.hash(password, 10)
    });
}

export const credentialsExist = async (username : string, email : string) : Promise<{exists : boolean, message : string[]}> => {
    let result : {exists : boolean, message : string[]} = {
        exists : false,
        message : []
    };

    try{
        const emailExists = (await tbUser().where('email', email)).length > 0;
        const usernameExists = (await tbUser().where('username', username)).length > 0;

        result.exists = emailExists || usernameExists;
        
        if(emailExists || usernameExists) result.message.push(USER_EXIST);

    }catch(e : any){
        console.error(e);
    }

    return result;
}

