import {Router} from "express";
import {createEventHandler} from "./event.controller";
import {authenticate, authorize} from "../../middleware/auth.middleware";

const router = Router();

router.post("/", authenticate, authorize("organizer"), createEventHandler);

export default router;