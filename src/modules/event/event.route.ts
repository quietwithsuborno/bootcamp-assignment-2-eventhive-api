import {Router} from "express";
import {createEventHandler, getAllEventsHandler, getEventByIdHandler , updateEventHandler} from "./event.controller";
import {authenticate, authorize} from "../../middleware/auth.middleware";

const router = Router();

router.post("/", authenticate, authorize("organizer"), createEventHandler);
router.get("/", getAllEventsHandler);
router.get("/:id", getEventByIdHandler);
router.patch("/:id", authenticate, updateEventHandler);
export default router;