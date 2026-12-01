import {Router} from "express";
import {createEventHandler, getAllEventsHandler, getEventByIdHandler } from "./event.controller";
import {authenticate, authorize} from "../../middleware/auth.middleware";

const router = Router();

router.post("/", authenticate, authorize("organizer"), createEventHandler);
router.get("/", getAllEventsHandler);
router.get("/:id", getEventByIdHandler);

export default router;