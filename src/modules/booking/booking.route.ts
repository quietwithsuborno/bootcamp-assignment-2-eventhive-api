import {Router} from 'express';
import {authenticate} from '../../middleware/auth.middleware';
import {createBookingHandler, getMyBookingsHandler} from './booking.controller';

const router = Router()

router.post('/', authenticate, createBookingHandler);
router.get('/', authenticate, getMyBookingsHandler);

export default router;