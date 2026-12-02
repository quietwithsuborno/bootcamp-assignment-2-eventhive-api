import {pool} from '../../config/db';
import {AppError} from '../../utils/AppError';

const bookingColumns = "id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at";

export async function createBooking(userId: number, eventId: number, ticketsBooked: number){
    const client = await pool.connect();
    try{
        await client.query('BEGIN');

        const eventResult = await client.query(
            "select id, organizer_id, date, available_seats, price from events where id = $1 for update",
            [eventId]
        )

        const event = eventResult.rows[0];
        if(!event){
            throw new AppError(404, "Event not found");
        }

        if(event.organizer_id === userId){
            throw new AppError(403, "Organizer cannot book their own event");
        }

        if(new Date(event.date) <= new Date()){
            throw new AppError(400, "Cannot book an event that has already passed");
        }

        if(event.available_seats < ticketsBooked){
            throw new AppError(400, "Insufficient available seats for this event");
        }

        await client.query(
            "update events set available_seats = available_seats - $1 , updated_at = now() where id = $2",
            [ticketsBooked, eventId]
        );

        const bookingResult = await client.query(
            `insert into bookings (event_id, attendee_id, tickets_booked, total_price)
             values ($1, $2, $3, $4::numeric * $3::integer)
             returning ${bookingColumns}`,

            [eventId, userId, ticketsBooked, event.price]
        );

        await client.query('COMMIT');
        return bookingResult.rows[0];
    }

    catch(error){
        await client.query('ROLLBACK');
        throw error;
    }

    finally{
        client.release();
    }
}

export async function getMyBookings(userId: number){
    const result = await pool.query(
        `select b.id, b.tickets_booked, b.total_price, b.status, b.created_at, e.id as event_id, e.title, e.date, e.location
        from bookings b
        join events e on b.event_id = e.id
        where b.attendee_id = $1
        order by b.created_at desc, b.id desc`,
        [userId]
    )

    return result.rows.map(row => ({
        id: row.id,
        event: {
            id: row.event_id,
            title: row.title,
            date: row.date,
            location: row.location
        },
        tickets_booked: row.tickets_booked,
        total_price: row.total_price,
        status: row.status,
        created_at: row.created_at
    }))
}