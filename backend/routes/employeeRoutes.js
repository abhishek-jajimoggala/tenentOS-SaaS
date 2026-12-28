import { Router } from "express";
import * as c from "../controllers/employeeController.js";
import { tenantFromUrl } from "../middleware/tenantMiddleware.js";
import { employeeAuth } from "../middleware/employeeAuthMiddleware.js";
import { checkProfile } from "../middleware/employeeProfileMiddleware.js";
import { checkImage } from "../middleware/uploadMiddleware.js";
import { wrap } from "./wrap.js";

const router = Router();
router.post("/auth/:sub/register", wrap(tenantFromUrl), wrap(c.register));
router.post("/auth/:sub/login", wrap(tenantFromUrl), wrap(c.login));
router.put("/profile", wrap(employeeAuth), checkProfile, checkImage, wrap(c.updateProfile));
export default router;