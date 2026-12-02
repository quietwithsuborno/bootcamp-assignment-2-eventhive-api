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

    if(err instanceof SyntaxError && "body" in err){
        res.status(400).json({
            success: false,
            message: "Invalid JSON in request body",
        });
        return;
    }

    console.error(err);
    res.status(500).json({
        success: false,
        message: "Internal Server Error",
    });
}