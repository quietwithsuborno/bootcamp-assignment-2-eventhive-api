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

export async function updateEvent(id: number, userId: number, input: Partial<CreateEventInput>){
    const existing = await pool.query(
        `select ${eventColumns} from events where id = $1`,
        [id]
    );

    const event = existing.rows[0];
    if(!event){
        throw new AppError(404, "Event not found");
    }

    if(event.organizer_id !== userId){
        throw new AppError(403, "You can only update your own events");
    }

    const setParts: string[] = [];
    const values: unknown[] = [];

    for (const [column, value] of Object.entries(input)) {
        values.push(value);
        setParts.push(`${column} = $${values.length}`);
    }

    if(input.total_seats !== undefined){
        const soldResult = await pool.query(
            `select coalesce(sum(tickets_booked), 0) as sold from bookings where event_id = $1 and status = 'confirmed'`,
            [id]
        );
        const sold = Number(soldResult.rows[0].sold);

        const newAvailable = input.total_seats - sold;
        if(newAvailable < 0){
            throw new AppError(400, "total_seats cannot be lower than tickets already sold");
        }

        values.push(newAvailable);

        setParts.push(`available_seats = $${values.length}`);
    }

    setParts.push(`updated_at = NOW()`);

    values.push(id);

    const result = await pool.query(
        `update events set ${setParts.join(", ")} where id = $${values.length} returning ${eventColumns}`,
        values
    );

    return result.rows[0];
}

export async function deleteEvent(id: number, userId: number){
    const existing = await pool.query(
        "select id, organizer_id from events where id = $1",
        [id]
    )

    const event = existing.rows[0];
    if(!event){
        throw new AppError(404, "Event not found");
    }

    if(event.organizer_id !== userId){
        throw new AppError(403, "You can only delete your own events");
    }

    const confirmed = await pool.query(
        "select 1 from bookings where event_id = $1 and status = 'confirmed'",
        [id]
    )

    if (confirmed.rows.length > 0){
        throw new AppError(400, "Cannot delete an event that has confirmed bookings");
    }

    await pool.query(
        "delete from events where id = $1",
        [id]
    );
}