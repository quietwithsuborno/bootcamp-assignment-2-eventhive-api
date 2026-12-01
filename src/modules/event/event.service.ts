import {pool} from "../../config/db";
import {CreateEventInput} from "./event.validation";
import {AppError} from "../../utils/AppError";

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

export async function getAllEvents(search?: string){
    if(search){
        const result = await pool.query(
            `select ${eventColumns} from events where title ILIKE $1 OR description ILIKE $1 order by created_at desc`,
            [`%${search}%`]
        );
        return result.rows;
    }

    const result = await pool.query(
        `select ${eventColumns} from events order by created_at desc`
    )
    return result.rows;
}

export async function getEventId(id: number){
    const eventResult = await pool.query(
        `select ${eventColumns} from events where id = $1`,
        [id]
    );

    const event = eventResult.rows[0];
    if(!event){
        throw new AppError(404, "Event not found");
    }

    const orgnizerResult = await pool.query(
        "select id, name, email from users where id = $1",
        [event.organizer_id]
    );

    return {...event, organizer: orgnizerResult.rows[0]};
}