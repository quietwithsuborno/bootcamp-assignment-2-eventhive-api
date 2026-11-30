import {Request, Response, NextFunction} from "express";
import { AppError } from "../utils/AppError";

export function errorHandler(
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction
)
{
    if(err instanceof AppError){
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
            errors: err.errors,
        });
        return;
    }

    console.error(err);
    res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
}