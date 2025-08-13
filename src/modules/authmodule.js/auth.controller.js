import { Router } from "express";
import * as authservices from "./auth.service.js";
const router=Router()

router.post("/signup",authservices.signUp);
router.post("/login",authservices.login);
router.post("/refresh_token",authservices.refreshToken);
router.post("/confirm",authservices.confirmEmail);
router.post("/forgetPass",authservices.forgetPass);
router.patch("/changePass",authservices.changePass);

export default router;