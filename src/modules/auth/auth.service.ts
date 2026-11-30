import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import bcrypt from "bcrypt";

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