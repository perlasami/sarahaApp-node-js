import { Router } from "express";
import * as authservices from "./auth.service.js";
import { validation } from "../../middleware/validation.middleware.js";
import { confirmEmailSchema, loginSchema, signupSchema } from "./auth.validation.js";
import { auth } from "../../middleware/authmiddleware.js";
const router=Router()

router.post("/signup",validation(signupSchema),authservices.signUp);
router.post("/login",authservices.login);
router.post("/refresh_token",authservices.refreshToken);
router.post("/confirm",validation(confirmEmailSchema),authservices.confirmEmail);
router.patch("/resendCode",authservices.resendCode);
router.post("/forgetPass",authservices.forgetPass);
router.patch("/changePass",authservices.changePass);
router.post("/login2",validation(loginSchema),authservices.login2);
router.patch("/update-email",auth(),authservices.updateEmail);
router.patch("/confirm-email",authservices.confirmEmail);
router.patch("/resendOtp-email",auth(),authservices.resendUpdateEmailOtp);
router.patch("/update-pass",auth(false),authservices.updatePassword);
router.post("/logout",auth(false),authservices.logout);
router.post("/logoutAll",auth(false),authservices.logoutFromAllDevices);
export default router;