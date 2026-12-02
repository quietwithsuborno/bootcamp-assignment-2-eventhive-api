import {Router} from "express";
import {createEventHandler, getAllEventsHandler, getEventByIdHandler , updateEventHandler, deleteEventHandler} from "./event.controller";
import {authenticate, authorize} from "../../middleware/auth.middleware";

const router = Router();

router.post("/", authenticate, authorize("organizer"), createEventHandler);
router.get("/", getAllEventsHandler);
router.get("/:id", getEventByIdHandler);
router.patch("/:id", authenticate, updateEventHandler);
router.delete("/:id", authenticate, deleteEventHandler);




export default router;