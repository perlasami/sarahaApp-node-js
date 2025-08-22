import { Router } from "express";
import { uploadFile,fileTypes } from "../../utils/multer/multer.js";
import { sendMessage,getUserMessages } from "./message.service.js";
import { auth } from "../../middleware/authmiddleware.js";
const router=Router()


router.post(
  '/send-message',
  uploadFile(fileTypes.image).array('images', 5), 
  sendMessage
);
router.get('/get-user-messages', auth(), getUserMessages);


export default router;