import { Request, Response } from "express";
import { signupUser } from "./auth.service";
import { validateSignup } from "./auth.validation";

export async function signup(req: Request, res: Response) {
    const { name, email, password, role } = validateSignup(req.body);

    const user = await signupUser(name, email, password, role);

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: user,
    });
}