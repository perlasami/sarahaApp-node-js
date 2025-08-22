import usermodel from "../../DB/models/user.model.js";
import { uploadMultiFiles } from "../../utils/multer/cloud.services.js";
import { successRes } from "../../utils/success.res.js";
import { Message } from "../../DB/models/message.model.js";
import { fileTypes } from "../usermodule.js/user.validation.js";

export const sendMessage = async (req, res, next) => {
  try {
    const { from, to, body } = req.body;

    
    const sender = await usermodel.findById(from);
    if (!sender) {
      return res.status(404).json({ message: "Sender not found" });
    }

    
    const receiver = await usermodel.findById(to);
    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }

   
    let images = [];
    if (req.files?.length > 0) {
      const paths = req.files.map(file => file.path);
      images = await uploadMultiFiles({
        paths,
        dest: `messages/${receiver._id}`
      });
    }

    
    const message = await Message.create({
      from,
      to,
      body,
      images
    });

    return successRes({ res, status: 201, data: message });

  } catch (error) {
    next(error); 
  }
};


export const getUserMessages = async (req, res, next) => {
  const userId = req.user._id;
  const user = await usermodel.findById(userId)
    .populate({
      path: 'messages',
      select: 'from body images',
      populate: [
        {
          path: 'from',
          select: 'name email phone'
        }
      ]
    });

  return successRes({ res, data: user });
};