import { Request, Response } from "express";
import { signupUser, loginUser } from "./auth.service";
import { validateSignup, validateLogin } from "./auth.validation";

export async function signup(req: Request, res: Response) {
    const { name, email, password, role } = validateSignup(req.body);

    const user = await signupUser(name, email, password, role);

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: user,
    });
}

export async function login(req:Request, res:Response){
    const {email, password} = validateLogin(req.body);
    const data = await loginUser(email, password);

    res.status(200).json({success: true, message: "Login successful", data});
}