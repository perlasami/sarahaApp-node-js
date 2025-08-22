import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: "dytcgx5uz",
  api_key: "776879729254749",
  api_secret: "VbDTgaLeNqJ2kxPgdKXLZFLWMIQ",
  secure: true
});
console.log("Cloudinary ENV:", {
  CLOUD_NAME: process.env.CLOUD_NAME,
  API_KEY: process.env.API_KEY,
  API_SECRET: process.env.API_SECRET
});

export default cloudinary;
