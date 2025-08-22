import Joi from 'joi';
import { generalValidation } from '../../middleware/validation.middleware.js';

export const getUserProfileSchema = {
  params: Joi.object({
    id: generalValidation.id
  })
};



export const fileTypes = {
  image: [
    'image/gif',
    'image/jpeg',
    'image/png',
    'image/webp'
  ],
  video: [
    'video/mp4',
    'video/webm'
  ]
};


export const uploadImageSchema = {
  file: Joi.object({
    fieldname: Joi.string().valid('image').required(),
    originalname: Joi.string().required(),
    encoding: Joi.string().required(),
    mimetype: Joi.string()
      .valid(...fileTypes.image, ...fileTypes.video)
      .required(),
    destination: Joi.string().required(),
    filename: Joi.string().required(),
    path: Joi.string().required(),
    size: Joi.number().max(1024 * 1024 * 50).required() 
  }).required()
};

export const coverImagesSchema = {
  files: Joi.array().items(
    Joi.object({
      fieldname: Joi.string().valid('cover').required(),
      originalname: Joi.string().required(),
      encoding: Joi.string().required(),
      mimetype: Joi.string()
        .valid(...fileTypes.image)
        .required(),
      destination: Joi.string().required(),
      filename: Joi.string().required(),
      path: Joi.string().required(),
      size: Joi.number().max(1024 * 1024 * 50).required() 
    }).required()
  ).min(1).max(3) 
};