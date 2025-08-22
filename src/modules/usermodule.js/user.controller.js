import { Router } from "express";
import { getUserProfile, shareProfile, softDelete, updateUser, userProfile,restoreAccount,hardDelete, uploadImage,coverImages } from "./user.service.js";
import { allowTo, auth } from "../../middleware/authmiddleware.js";
import { Roles } from "../../DB/models/user.model.js";
import { fileTypes, uploadFile } from "../../utils/multer/multer.js";
import { type } from "os";
import { validation } from "../../middleware/validation.middleware.js";
import { uploadImageSchema } from "./user.validation.js";
import { cloudUploadFile } from "../../utils/multer/multer.cloud.js";
const router=Router()

router.get("/:id",auth(),allowTo(Roles.admin),getUserProfile)
router.get('/share-profile', auth(), shareProfile)
router.get('/user-profile/:id',  userProfile)
router.put('/update/:id',  auth(),updateUser)
router.patch('/soft-delete/:id',  auth(),softDelete)
router.patch('/restore-account/:id',  auth(false),restoreAccount)
router.delete('/hard-delete/:id',  auth(false),hardDelete)
router.patch(
  "/upload-image",
  auth(false),
  cloudUploadFile(fileTypes.image).single("image"),  
  validation(uploadImageSchema),
  uploadImage
);

router.patch(
  "/cover-images",
  auth(),
  cloudUploadFile({ type: fileTypes.image }).array('images', 5),
  validation(coverImages),
  coverImages
);


export default router;