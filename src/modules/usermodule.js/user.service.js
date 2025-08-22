import jwt from "jsonwebtoken";
import usermodel, { Roles } from "../../DB/models/user.model.js";
import { successRes } from "../../utils/success.res.js";
import CryptoJS from "crypto-js";
import { decryption } from "../../utils/crypto.js";
import fs from "fs"
import cloudinary from "../../utils/multer/cloudinary.js";
import { uploadSingleFile,destroySingleFile,deleteByPrefix,deleteFolder } from "../../utils/multer/cloud.services.js";
export const getUserProfile = async (req, res, next) => {
  try {
    
    const user = await usermodel.findById(req.user._id).lean();

    if (!user) {
      throw new Error("User not found", { cause: 404 });
    }

    
    
    user.phone = decryption(user.phone)

    successRes({ res, data: user, status: 202 });
  } catch (error) {
    next(error);
  }
};


export const shareProfile = async (req, res, next) => {
  try {
    const user = req.user;
    const link = `${req.protocol}://${req.host}/users/user-profile/${user._id}`;
    
    successRes({ res, data: { link, message: "Shareable profile link" } });
  } catch (error) {
    next(error);
  }
};

export const userProfile = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await usermodel.findById(id).select('name age gender coverImages uploadImage'); // Exclude sensitive data

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    successRes({ res, data: user });
  } catch (error) {
    next(error);
  }
};


export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    console.log("Update body:", req.body);

    const user = await usermodel.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    
    Object.assign(user, req.body);

    
    const updatedUser = await user.save();

    res.status(200).json({
      message: "User updated successfully",
      data: updatedUser
    });
  } catch (err) {
    next(err);
  }
};

export const softDelete=async(req,res,next)=>{
  const id=req.params.id;
  const loggeduser=req.user;
  let user=await usermodel.findById(id);
  if(!user){
    throw new Error("User not found", { cause: 404 });
  }
  if(loggeduser._id.toString()!=user._id.toString() && loggeduser.rolle != Roles.admin){
    throw new Error("you are not allowed to delete this account", { cause: 404 });

  }
  user.isActive=false;
  user.deletedBy=loggeduser._id;
  await user.save()
  successRes({ res, status: 202 })
}

export const restoreAccount=async(req,res,next)=>{
    const id = req.params.id;
  const loggedUser = req.user;
  const user = await usermodel.findById(id);
  if (!user) {
    return next(new NotFoundError())
  }
  if (user.isActive) {
    return next(new Error('this account not delete', { cause: 409 }))
  }
  if (!(loggedUser.role == Roles.admin || (user._id.toString() == id && user.deletedBy.toString() == user._id.toString()))) {
  return next(new Error('you are not allowed to restore this account', { cause: 401 }))
}
  user.isActive = true
  user.deletedBy = undefined
  await user.save()
  successRes({ res})

}

export const hardDelete = async (req, res, next) => {
  const id = req.params.id
  const user = await usermodel.findById(id)
  if (user.role == Roles.admin) {
    return next(new Error('admin account can not be deleted', { cause: 400 }))
  }
  const folderPath = user.profileImage.split('/');
  folderPath.pop(); 
  const folder = folderPath.join('/');
  console.log(folder);

  fs.rmdirSync(path.resolve(`.${folder}`), { recursive: true });
  await deleteFolder({ folder: `users/${user.name}_${user._id}` });
  await user.deleteOne();

  successRes({ res })
}

// controller


export const uploadImage = async (req, res, next) => {
  const user = req.user;
  const file = req.file;

  const { secure_url, public_id } = await await uploadSingleFile({
  path: file.path,
  folder: `users/${user.name}_${user._id}/profile`
});

if (user.profileImage?.public_id) {
  await destroySingleFile({ public_id: user.profileImage.public_id });
}

  user.profileImage = { secure_url, public_id };
  await user.save();

  successRes({ res, data: user });
};

export const coverImages = async (req, res, next) => {
  try {
    const user = req.user;
    const coverImages = [];

    for (const file of req.files) {
      const { public_id, secure_url } = await uploadSingleFile({
        path: file.path,
        folder: `users/${user.name}_${user._id}/cover`
      });
      coverImages.push({ public_id, secure_url });
    }

    user.coverImages = coverImages;
    await user.save();

    successRes({ res, data: user });
  } catch (err) {
    next(err);
  }
};


