import { Roles,Gender } from "../DB/models/user.model.js";
const data = ['body', 'params', 'query','file','files'];
import Joi from "joi";

export const validation = (schema) => {
  return (req, res, next) => {
    const validationErrors = [];

    data.forEach((key) => {
      const result = schema[key]?.validate(req[key], { abortEarly: false });

      if (result?.error) {
        validationErrors.push(...result.error.details);
      }
    });

    if (validationErrors.length > 0) {
      return next(new Error(validationErrors[0].message, { cause: 400 }));
    } else {
      next();
    }
  };
};

export const generalValidation = {
  email: Joi.string().email(),
  name: Joi.string().min(3).max(30),
  password: Joi.string().min(7).max(20),
  confirmPassword: Joi.string().valid(Joi.ref('password')),
  phone: Joi.string().length(11),
  
  gender: Joi.string().valid(Gender.male, Gender.female),
  role: Joi.string().valid(Roles.admin, Roles.user),
  age: Joi.number().min(18).max(50),
   id: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      "string.pattern.base": "Invalid ObjectId format",
      "any.required": "Id is required"
    })

  
};