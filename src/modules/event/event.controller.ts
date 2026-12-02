import {Request, Response} from "express";
import {createEvent, getAllEvents, getEventId, updateEvent, deleteEvent} from "./event.service";
import {parseId} from "../../utils/parseId";
import {validateCreateEvent, validateUpdateEvent} from "./event.validation";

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

export async function updateEventHandler(req: Request, res: Response) {
    const id = parseId(req.params.id);
    const input = validateUpdateEvent(req.body);

    const event = await updateEvent(id, req.user!.id, input);

    res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: event,
    });
}

export async function deleteEventHandler(req: Request, res: Response) {
    const id = parseId(req.params.id);

    await deleteEvent(id, req.user!.id);

    res.status(200).json({
        success: true,
        message: "Event deleted successfully",
        data: null,
    });
}