import {Router} from 'express';
import {authenticate} from '../../middleware/auth.middleware';
import {createBookingHandler, getMyBookingsHandler, cancelBookingHandler} from './booking.controller';

const router = Router()

router.post('/', authenticate, createBookingHandler);
router.get('/', authenticate, getMyBookingsHandler);
router.patch('/:id/cancel', authenticate, cancelBookingHandler);



export default router;