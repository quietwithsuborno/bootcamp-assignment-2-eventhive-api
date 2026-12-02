import {AppError, FieldError} from "../../utils/AppError";

export function validateCreateBooking(body: any):{
    event_id: number; tickets_booked: number;
}{
    const data = body ?? {};
    const errors: FieldError[] = [];

    if(!Number.isInteger(data.event_id) || data.event_id <= 0 || data.event_id > 2147483647){
        errors.push({
            field: "event_id",
            message: "event_id must be a positive integer"
        });
    }

    if(!Number.isInteger(data.tickets_booked) || data.tickets_booked < 1){
        errors.push({
            field: "tickets_booked",
            message: "Must be at least 1"
        });
    }

    if(errors.length > 0){
        throw new AppError(400, "Validation Error", errors);
    }

    return {event_id: data.event_id, tickets_booked: data.tickets_booked};
}