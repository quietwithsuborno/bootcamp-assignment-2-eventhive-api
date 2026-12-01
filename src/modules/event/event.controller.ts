import {Request, Response} from "express";
import {createEvent} from "./event.service";
import {validateCreateEvent} from "./event.validation";

export async function createEventHandler(req: Request, res: Response) {
    const input = validateCreateEvent(req.body);

    const event = await createEvent(input, req.user!.id);

    res.status(201).json({
        success: true,
        message: "Event created successfully",
        data: event,
    });
}