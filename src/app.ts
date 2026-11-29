import express from "express";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.json({success: true, message: "EventHive API is running"});
});

export default app;