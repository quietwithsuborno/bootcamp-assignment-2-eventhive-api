import {pool} from "../../config/db";
import {CreateEventInput} from "./event.validation";

const eventColumns = "id, title, description, category, date, location, total_seats, available_seats, price, organizer_id, created_at, updated_at";

export async function createEvent(input: CreateEventInput, organizerId: number) {

    const result = await pool.query(
        `INSERT INTO events
        (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING ${eventColumns}`, 
        [
            input.title,
            input.description,
            input.category,
            input.date,
            input.location,
            input.total_seats,
            input.price,
            organizerId
        ]
    );

    return result.rows[0];
}