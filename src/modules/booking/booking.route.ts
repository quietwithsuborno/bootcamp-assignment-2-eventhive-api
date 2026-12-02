import {Router} from 'express';
import {authenticate} from '../../middleware/auth.middleware';
import {createBookingHandler} from './booking.controller';

const router = Router()

router.post('/', authenticate, createBookingHandler);

export default router;