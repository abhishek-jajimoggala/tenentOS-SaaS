import { Router } from "express";
import * as c from "../controllers/adminController.js";
import { employeeAuth } from "../middleware/employeeAuthMiddleware.js";
import { allow } from "../middleware/adminAuthMiddleware.js";
import { wrap } from "./wrap.js";

const router = Router();
router.get("/", wrap(employeeAuth), allow("admin", "manager"), wrap(c.listUsers));
router.patch("/:id", wrap(employeeAuth), allow("admin"), wrap(c.changeRole));
export default router;