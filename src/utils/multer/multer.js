import multer from "multer";
import path from "path";
import fs from "fs";

export const fileTypes = {
  image: [
    "image/gif",
    "image/jpeg",
    "image/png",
    "image/webp",
  ],
  video: [
    "video/mp4",
    "video/webm",
  ],
};

export const uploadFile = (allowedTypes = fileTypes.image) => {
  const storage = multer.diskStorage({
    destination: (req, file, callback) => {
      
      const folder = req.user
        ? `${req.user._id}_${req.user.name}`
        : "guest";

      const dest = `uploads/${folder}`;
      req.dest = dest;

      const fullDest = path.resolve(".", dest);

      if (!fs.existsSync(fullDest)) {
        fs.mkdirSync(fullDest, { recursive: true });
      }
      callback(null, fullDest);
    },
    filename: (req, file, callback) => {
      
      const prefix = req.user ? req.user.name : "guest";
      const name = `${prefix}_${Date.now()}${path.extname(file.originalname)}`;
      callback(null, name);
    },
  });

  const fileFilter = (req, file, callback) => {
    if (allowedTypes.includes(file.mimetype)) {
      return callback(null, true);
    }
    return callback(
      new Error("invalid file type", { cause: 400 }),
      false
    );
  };

  return multer({ storage, fileFilter });
};
