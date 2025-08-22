import multer from "multer";
import path from "path";
import fs from "fs";

export const fileTypes = {
  image: ["image/gif", "image/jpeg", "image/png", "image/webp"],
  video: ["video/mp4", "video/webm"]
};

export const cloudUploadFile = (allowedTypes  = fileTypes.image, folder = "uploads") => {
  
  const uploadPath = path.join(process.cwd(), folder);
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueName + path.extname(file.originalname));
    }
  });

  
  const fileFilter = (req, file, callback) => {
    console.log("DEBUG allowed types:", type, "file mimetype:", file?.mimetype);
    if (type.includes(file.mimetype)) {
      return callback(null, true);
    }
    return callback(new Error("Invalid file type", { cause: 400 }), false);
  };

  return multer({ storage, fileFilter });
};
