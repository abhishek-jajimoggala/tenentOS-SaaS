import { Router } from "express";
import * as c from "../controllers/taskController.js";
import { employeeAuth } from "../middleware/employeeAuthMiddleware.js";
import { wrap } from "./wrap.js";

const router = Router();
router.use(wrap(employeeAuth));
router.get("/:type", wrap(c.list));
router.post("/:type", wrap(c.add));
router.patch("/:type/:id", wrap(c.update));
router.delete("/:type/:id", wrap(c.remove));
export default router;