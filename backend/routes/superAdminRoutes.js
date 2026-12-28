import { Router } from "express";
import * as c from "../controllers/superAdminController.js";
import { superAdminAuth } from "../middleware/superAdminAuthMiddleware.js";
import { wrap } from "./wrap.js";

const router = Router();
router.get("/exists", wrap(c.exists));
router.post("/register", wrap(c.register));
router.post("/login", wrap(c.login));
router.use(superAdminAuth);
router.get("/data", wrap(c.dashboard));
router.post("/companies", wrap(c.addCompany));
router.patch("/companies/:id", wrap(c.updateCompany));
router.put("/settings", wrap(c.updateSettings));
export default router;