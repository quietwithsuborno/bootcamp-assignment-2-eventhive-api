import {Request, Response} from 'express';
import {createBooking} from './booking.service';
import {validateCreateBooking} from './booking.validation';


export async function createBookingHandler(req: Request, res: Response){
    const {event_id, tickets_booked} = validateCreateBooking(req.body);

    const booking = await createBooking(req.user!.id, event_id, tickets_booked);

    res.status(201).json({
        success: true,
        message: "Tickets booked successfully",
        data: booking
    });
}