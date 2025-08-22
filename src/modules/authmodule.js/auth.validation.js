import Joi from "joi";

import { Roles, Gender } from "../../DB/models/user.model.js";
import { generalValidation } from "../../middleware/validation.middleware.js";
export const loginSchema = {
  body: Joi.object({
    email: generalValidation.email.required(),
    password: generalValidation.password.required()
  })
};

export const confirmEmailSchema = {
  body: Joi.object({
    email: generalValidation.email.required(),
    otp: Joi.number().required()
  })
};

export const signupSchema = {
  body: Joi.object({
    name: generalValidation.name.required(),
    email: generalValidation.email.required(),
    password: generalValidation.password.required(),
    confirmPassword: generalValidation.confirmPassword.required(),
    phone: generalValidation.phone.regex(new RegExp(/^(\+26|0020|0)?1[0125][0-9]{8}$/)),
    gender: generalValidation.gender,
    role: generalValidation.role,
    age: generalValidation.age
  }).required()
};