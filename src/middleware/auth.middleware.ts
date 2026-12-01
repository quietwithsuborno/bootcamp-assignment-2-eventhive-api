import { NextFunction, Request, Response } from "express";
import jwt, {JwtPayload} from "jsonwebtoken";
import {env} from "../config/env";
import { AppError } from "../utils/AppError";

export function authenticate(req: Request, res: Response, next: NextFunction){
    const header = req.headers.authorization;

    if(!header){
        throw new AppError(401, "Authentication required");
    }

    const token = header.replace(/^Bearer\s+/i, "");

    let payload: JwtPayload

    try{
        payload = jwt.verify(token, env.jwtSecret) as JwtPayload;
    }
    catch{
        throw new AppError(401, "Invalid or expired token");
    }

    req.user = {id: payload.id, role:payload.role};

    next();
}

export function authorize(...allowedRoles: string[]){
    return (req:Request, res:Response, next: NextFunction)=>{
        if(!req.user){
            throw new AppError(401, "Authentication required");
        }
        if(!allowedRoles.includes(req.user.role)){
            throw new AppError(403, "You do not have permission to perform this action")
        }

        next();
    };
};