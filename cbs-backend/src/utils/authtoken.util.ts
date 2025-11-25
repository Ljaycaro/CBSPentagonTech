import crypto from 'crypto';
import { tbUser, tbAuthToken, AuthTokenModel } from '../db';
import { v4 as uuidv4 } from "uuid";
import { AUTH_TOKEN_EXPIRED, AUTH_TOKEN_INVALID, USER_NOT_EXIST } from '../errors/errorlist';
import { IAuthedUserDTO } from './auth.util';

const ONE_HOUR = 60 * 60 * 1000;

export const generateToken = (length: number = 32): string => {
  return crypto.randomBytes(length).toString('hex');
}

export const createAuthToken = async (user_uuid : string) : Promise<AuthTokenModel | undefined> => {
    try{
        //check first if user_uuid exists
        const userExists = await tbUser().where('id', user_uuid).first();
        if(!userExists) throw new Error("User doesn't exist!");

        invalidateUserTokens(userExists.id!);

        //create auth token

        const row_id = uuidv4();

        await tbAuthToken().insert({
            id : row_id,
            user_id : userExists.id,
            token : generateToken(),
            expires_at : new Date(Date.now() + ONE_HOUR)
        })

        const tokenRecord = await tbAuthToken().where('id', row_id).first();

        return tokenRecord;

    }catch(e : any){
        console.error(e);
        return undefined;
    }
}

export const validateAuthToken = async (token : string) : Promise<IAuthedUserDTO | boolean> => {
    try{
        const tokenRecord = await tbAuthToken().where('token', token).first();
        if(!tokenRecord) throw new Error(AUTH_TOKEN_INVALID)

        const dateNow = new Date();
        const expiresAt = new Date(tokenRecord.expires_at);

        if(expiresAt < dateNow) {
            invalidateAuthToken(token);
            throw new Error(AUTH_TOKEN_EXPIRED);
        }

        const userRecord = await tbUser().where('id', tokenRecord.user_id).first();
        if(!userRecord) throw new Error(USER_NOT_EXIST);

        const authedUser : IAuthedUserDTO = {
            _token: tokenRecord.token,
            _role: [],
            username: userRecord.username,
            email: userRecord.email
        }

        return authedUser;

    }catch(e : any){
        return false;
    }
}

export const invalidateAuthToken = async (token : string) => {
    await tbAuthToken().where('token', token).delete();
}

export const invalidateUserTokens = async (user_id : string) => {
    //Invalidate existing tokens of user
    await tbAuthToken().where('user_id', user_id).delete();
}