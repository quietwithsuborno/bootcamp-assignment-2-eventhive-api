import {Router} from "express"

const router = Router()

router.post("/signup", (req, res) => {
    res.json({success: true, message: "Signup Route Working", received: req.body});
});

export default router