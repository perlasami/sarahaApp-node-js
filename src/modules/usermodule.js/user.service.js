import jwt from "jsonwebtoken";
import usermodel from "../../DB/models/user.model.js";
import { successRes } from "../../utils/success.res.js";
import CryptoJS from "crypto-js";
import { decryption } from "../../utils/crypto.js";

export const getUserProfile = async (req, res, next) => {
  try {
    
    const user = await usermodel.findById(req.user._id).lean();

    if (!user) {
      throw new Error("User not found", { cause: 404 });
    }

    
    //const bytes = CryptoJS.AES.decrypt(user.phone, process.env.cryptokey);
    user.phone = decryption(user.phone)

    successRes({ res, data: user, status: 202 });
  } catch (error) {
    next(error);
  }
};
