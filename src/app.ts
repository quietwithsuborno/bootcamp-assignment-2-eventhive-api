import express from "express";
import {errorHandler} from "./middleware/error.middleware";
import authRouter from './modules/auth/auth.route'
import eventRouter from './modules/event/event.route'
import bookingRouter from './modules/booking/booking.route'

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.json({success: true, message: "EventHive API is running"});
});

app.use("/api/v1/auth", authRouter)
app.use("/api/v1/events", eventRouter)
app.use("/api/v1/bookings", bookingRouter)

app.use((req,res)=>{
    res.status(404).json({success: false, message: "Route not found"})
})

app.use(errorHandler);

export default app;