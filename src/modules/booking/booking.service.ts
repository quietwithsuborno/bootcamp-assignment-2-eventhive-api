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


export async function cancelBooking(bookingId: number, userId: number){
    const client = await pool.connect();
    try{
        await client.query('BEGIN');

        const bookingResult = await client.query(
            "select id, event_id, attendee_id, tickets_booked, status from bookings where id = $1 for update",
            [bookingId]
        );

        const booking = bookingResult.rows[0];
        if(!booking){
            throw new AppError(404, "Booking not found");
        }

        if(booking.attendee_id !== userId){
            throw new AppError(403, "You can only cancel your own bookings");
        }

        if (booking.status === 'cancelled') {
            throw new AppError(409, "Booking is already cancelled");
        }

        const eventResult = await client.query(
            "select date from events where id = $1 for update",
            [booking.event_id]
        )

        if (new Date(eventResult.rows[0].date) <= new Date()) {
            throw new AppError(400, "Cannot cancel a booking for an event that has started");
        }

        const updateResult = await client.query(
            `update bookings set status = 'cancelled', updated_at = now() where id = $1 returning ${bookingColumns}`,
            [bookingId]
        )

        await client.query(
            "update events set available_seats = available_seats + $1, updated_at = now() where id = $2",
            [booking.tickets_booked, booking.event_id]
        );

        await client.query('COMMIT');
        return updateResult.rows[0];
    }
    catch(error){
        await client.query('ROLLBACK');
        throw error;
    }
    finally{
        client.release();
    }
}