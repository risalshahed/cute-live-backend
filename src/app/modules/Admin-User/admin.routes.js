import { Router } from "express";
import { createAdminUsers } from "./admin.controller.js";

const router = Router();

router.post('/registration/new/admin/Account',createAdminUsers )

const adminUserRouter = router;
export default adminUserRouter;