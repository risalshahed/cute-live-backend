import { Router } from "express";
import authOperationRoute from "../modules/Users/users.routes.js";
import adminUserRouter from "../modules/Admin-User/admin.routes.js";
import agencyRoutes from "../modules/Agency/agency.routes.js";

const router = Router();

const moduleRoutes = [
  {
    path: "/overview",
    route: authOperationRoute,
  },
  {
    path:'/auth',
    route: adminUserRouter
  },
  {
    path:'/agency',
    route: agencyRoutes
  }

];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;