import {Request, Response} from "express";
import {createEvent, getAllEvents, getEventId} from "./event.service";
import {parseId} from "../../utils/parseId";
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

export async function getAllEventsHandler(req: Request, res: Response) {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;

    const events = await getAllEvents(search);

    res.status(200).json({
        success: true,
        message: "Events retrieved successfully",
        data: events,
    });
} 

export async function getEventByIdHandler(req: Request, res: Response) {
    const id = parseId(req.params.id);

    const event = await getEventId(id);

    res.status(200).json({
        success: true,
        message: "Event retrieved successfully",
        data: event,
    });
}