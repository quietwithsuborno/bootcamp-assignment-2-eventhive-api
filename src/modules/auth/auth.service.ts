import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import bcrypt from "bcrypt";
import jwt, {SignOptions} from "jsonwebtoken";
import {env} from "../../config/env"

export async function signupUser(name: string, email: string, password: string, role: string) {
    const existing = await pool.query(
        "select id from users where email = $1",
        [email]
    );

    if (existing.rows.length > 0) {
        throw new AppError(409, "Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
        "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at, updated_at", 
        [name, email, hashedPassword, role]
    );

    return result.rows[0];
}

export async function loginUser(email:string, password: string){
    const invalidMessage = "Invalid email or password";

    const result = await pool.query(
        "select id, name, email, password, role from users where email = $1", [email]
    );

    const user = result.rows[0];
    if (!user) throw new AppError(401, invalidMessage);

    const passwordMatches = await bcrypt.compare(password, user.password);

    if(!passwordMatches) throw new AppError (401, invalidMessage);

    const token = jwt.sign(
        {id: user.id, role: user.role},
        env.jwtSecret,
        {expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"]}
    );

    return {
        token,
        user: {id:user.id, name:user.name, email:user.email, role:user.role},
    };
}