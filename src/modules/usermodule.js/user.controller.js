import { Router } from "express";
import { getUserProfile } from "./user.service.js";
import { allowTo, auth } from "../../middleware/authmiddleware.js";
import { Roles } from "../../DB/models/user.model.js";
const router=Router()

router.get("/:id",auth(),allowTo(Roles.admin),getUserProfile)



export default router;