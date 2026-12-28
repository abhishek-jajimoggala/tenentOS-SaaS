import { Router } from "express";
import { listCompanies } from "../controllers/TenantController.js";
import { wrap } from "./wrap.js";

const router = Router();
router.get("/", wrap(listCompanies));
export default router;