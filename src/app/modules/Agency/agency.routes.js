import { Router } from "express";
import { getAllAgencies, getAllAgency, loginAgency, registerAgency, updateApplicationStatus } from "./agency.controller.js";

const router = Router();

router.get('/all', getAllAgency)
router.get('/', getAllAgencies)
router.patch('/update-status/:id/:status', updateApplicationStatus)
router.post("/register/agency", registerAgency);
router.post("/login/agency", loginAgency);
const agencyRoutes = router;
export default agencyRoutes;