import {Request, Response} from 'express';
import {createBooking, getMyBookings, cancelBooking} from './booking.service';
import {validateCreateBooking} from './booking.validation';
import {parseId} from '../../utils/parseId';


export async function createBookingHandler(req: Request, res: Response){
    const {event_id, tickets_booked} = validateCreateBooking(req.body);

    const booking = await createBooking(req.user!.id, event_id, tickets_booked);

    res.status(201).json({
        success: true,
        message: "Tickets booked successfully",
        data: booking
    });
}

export async function getMyBookingsHandler(req: Request, res: Response){
    const bookings = await getMyBookings(req.user!.id);

    res.status(200).json({
        success: true,
        message: "Bookings retrieved successfully",
        data: bookings
    });
}

export async function cancelBookingHandler(req: Request, res: Response){
    const id = parseId(req.params.id);
    const booking = await cancelBooking(id, req.user!.id);

    res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: booking
    });
}