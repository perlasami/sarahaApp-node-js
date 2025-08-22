import usermodel  from "../../DB/models/user.model.js";
import { successRes } from "../../utils/success.res.js";
import { create, findOne } from "../../DB/DBServices.js";
import jwt from "jsonwebtoken"
import CryptoJS from "crypto-js";
import comparePass from "../../DB/models/user.model.js"
import { Roles } from "../../DB/models/user.model.js";
import { decodeToken, types } from "../../middleware/authmiddleware.js";
import { encryption } from "../../utils/crypto.js";
import { compare, hash } from "../../utils/bcrypt.js";
import { customAlphabet, nanoid } from "nanoid";
import { template } from "../../utils/sendEmail/generateHtml.js";
import { sendEmail } from "../../utils/sendEmail/sendEmail.js";
import { createOtp, emailEmitter } from "../../utils/sendEmail/email_events.js";
import { loginSchema } from "./auth.validation.js";
import { revokeTokenModel } from "../../DB/models/revokeToken.model.js";
export const signUp = async (req, res, next) => {
    
        const { name, email, password, age, role, gender, phone } = req.body;

        
        const isExist = await findOne(usermodel, { 
            $or: [
                { email },
                { phone }
            ]
        });

        if (isExist) {
            throw new Error(
                isExist.phone === phone 
                    ? "please enter another phone" 
                    : "please enter another email",
                { cause: 400 }
            );
        }

       const otp=createOtp()
        // Create new user


        const user=await create(usermodel,{
            name, 
            email, 
            password,
            age, 
            role, 
            gender, 
            phone:encryption(phone),
            emailOtp:{
                otp: await  hash(otp),
                expiredIn:Date.now() + 120*1000
            }
        })
        emailEmitter.emit('confirmEmail', { email: user.email, otp, userName: user.name });
        


        successRes({res,data:user,status:201})

    };


export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await findOne(usermodel, { email });
        if (!user) {
            throw new Error("INVALID CREDENTIALS", { cause: 400 });
        }
        if (!user.confirmed) {
            return next(new Error('email not confirmed ', { cause: 400 }));
        }

        const isMatch = await user.comparePass(password);
        if (!isMatch) {
            throw new Error("INVALID CREDENTIALS", { cause: 400 });
        }

        const payload = {
            _id: user._id,
            email: user.email
        };
        let accessSignature = ""
        let refreshSignature = ""
        
        switch (user.role) {
            case Roles.admin:
                accessSignature = process.env.admin_access_signature
                refreshSignature = process.env.admin_refresh_signature
                break
            case Roles.user:
                accessSignature = process.env.user_access_signature
                refreshSignature = process.env.user_refresh_signature
                break
        }

        const jti=nanoid()
        const accesstoken = jwt.sign(payload, accessSignature, { expiresIn: "20m",jwtid: jti });
        const refreshtoken = jwt.sign(payload, refreshSignature, { expiresIn: "7d",jwtid: jti });

        successRes({ res, data: { accesstoken, refreshtoken }, status: 201 });
    } catch (err) {
        next(err);
    }
};



export const refreshToken = async (req, res, next) => {
    try {
        const { authorization } = req.headers;
        if (!authorization) {
            throw new Error("No token provided", { cause: 400 });
        }

        
        const {token} = authorization.startsWith("Bearer ")
            ? authorization.split(" ")[1]
            : authorization;

        const {user,decode} = await decodeToken({ tokenType: types.refresh, token, next });

        let accessSignature = ""
        switch (user.role) {
            case Roles.admin:
                accessSignature = process.env.admin_access_signature
                break
            case Roles.user:
                accessSignature = process.env.user_access_signature
                break
        }

        const accessToken = jwt.sign(
            { _id: user._id, email: user.email },
            accessSignature,
            { expiresIn: '1 H',jwtid:decoded.jti } 
        );

        res.json({ accessToken });
    } catch (error) {
        next(new Error("Invalid refresh token", { cause: 401 }));
    }
};

export const confirmEmail = async (req, res, next) => {
    const { email, emailOtp } = req.body;

    if (!email || !emailOtp) {
        return next(new Error("Email and OTP required"));
    }

    const user = await findOne(usermodel, { email });
    if (!user) {
        return next(new Error("User not found"));
    }

    if (!user.emailOtp) {
        return next(new Error("No OTP set for this user"));
    }

    if (user.emailOtp.expiredIn <= Date.now()) {
        return next(new Error("OTP expired.. please reconfirm your email"));
    }

    
    const otpInput = emailOtp.toString().trim();

    
    console.log("User OTP (hashed):", user.emailOtp.otp);
    console.log("Input OTP:", otpInput);

    const isOtpValid = await compare(otpInput, user.emailOtp.otp);

    if (!isOtpValid) {
        return next(new Error("Invalid OTP"));
    }

    user.confirmed = true;
    user.emailOtp = undefined;
    await user.save();

    successRes({ res, message: "Email confirmed successfully", status: 200 });
};


export const resendCode = async (req, res, next) => {
  const { email } = req.body;
  const user = await usermodel.findOne({ email });
  if (!user) {
    return next(new Error('user not found', { cause: 404 }));
  }

  const otp = createOtp();
  user.emailOtp.otp =await hash(otp);
  user.emailOtp.expiredIn = Date.now() + 120 * 1000;
  await user.save();
  emailEmitter.emit('sendEmail', { name: user.name, otp, email: user.email });
  return successRes({ res, status: 202 });
};

export const forgetPass = async (req, res, next) => {
    try {
        const { email } = req.body;

        
        const user = await usermodel.findOne({ email });

        if (!user) {
            return next(new Error("user not found", { cause: 404 }));
        }

        if (!user.confirmed) {
            return next(new Error("email not confirmed", { cause: 400 }));
        }

        const otp = createOtp();
        user.passwordOtp =await  hash(otp);
        await user.save();

        emailEmitter.emit('sendPasswordOTP', {
            email: user.email,
            userName: user.name,
            otp
        });

        res.status(200).json({ message: "OTP sent to your email" });
    } catch (err) {
        next(err);
    }
};

   



export const changePass = async (req, res, next) => {
    try {
        const { email, otp, newPassword } = req.body;

        
        if (!email || !otp || !newPassword) {
            return next(new Error("Email, OTP, and new password are required", { cause: 400 }));
        }

       
        const user = await usermodel.findOne({ email });
        if (!user) {
            return next(new Error("User not found", { cause: 404 }));
        }

        
        if (!user.passwordOtp) {
            return next(new Error("No OTP set for this user", { cause: 400 }));
        }

        
        const isMatch =await  compare(otp, user.passwordOtp);
        if (!isMatch) {
            return next(new Error("Invalid OTP", { cause: 400 }));
        }

        
        user.password = newPassword; 
        user.credentialsChangedAt=Date.now()
        user.passwordOtp = undefined; 
        await user.save(); 


        successRes({ res, status: 202 });
    } catch (err) {
        next(err);
    }
};


export const login2 = async (req, res, next) => {
  const { email, password } = req.body;

  
  const result = loginSchema.body.validate(req.body, { abortEarly: false });
  console.log({ result });

  if (result.error) {
    return next(new Error(result.error.details[0].message, { cause: 400 }));
  }

 
  const user = await usermodel.findOne({ email });

  if (!user) {
    return next(new Error('email not found', { cause: 404 }));
  }

  if (!user.confirmed) {
    return next(new Error('email not confirmed', { cause: 400 }));
  }

  
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    return next(new Error('invalid credentials', { cause: 401 }));
  }

  
  const token = generateToken(user); 

  
  return successRes({ res, data: { token }, status: 200 });
};

export const updateEmail = async (req, res, next) => {
  try {
    const { newEmail } = req.body;

    
    const user = await usermodel.findOne({ _id: req.user._id });
    if (!user) {
      return next(new Error("User not found", { cause: 404 }));
    }

    if (newEmail === user.email) {
      return next(new Error("enter unused email"));
    }

    const isExist = await usermodel.findOne({ email: newEmail });
    if (isExist) {
      return next(new Error("this email already exists"));
    }

    
    if (!user.emailOtp) user.emailOtp = {};
    if (!user.newEmailOtp) user.newEmailOtp = {};

    
    const oldEmailOtp = createOtp();
    user.emailOtp.otp = await hash(oldEmailOtp);
    user.emailOtp.expireIn = Date.now() + 60 * 1000;
    emailEmitter.emit("sendEmail", { name: user.name, email: user.email, otp: oldEmailOtp });

   
    const newEmailOtp = createOtp();
    user.newEmailOtp.otp = await hash(newEmailOtp);
    user.newEmailOtp.expireIn = Date.now() + 60 * 1000;
    emailEmitter.emit("sendEmail", { name: user.name, email: newEmail, otp: newEmailOtp });

    
    user.confirmed = false;

    
    user.newEmail = newEmail;
    await user.save();

    successRes({ res });
  } catch (err) {
    next(err);
  }
};


export const confirmUpdateEmail = async (req, res, next) => {
  const { oldEmailOtp, newEmailOtp, email } = req.body
  console.log(oldEmailOtp, newEmailOtp, email);

  const user = await usermodel.findOne({ email })
  if (!user) {
    return next(new Error('user not found', { cause: 404 }))
  }

  if (user.emailOtp.expireIn <= Date.now() || user.newEmailOtp.expireIn <= Date.now()) {
    return next(new Error('otp expired ... please reconfirm your email'))
  }

  if (!compare(oldEmailOtp, user.emailOtp.otp) || !compare(newEmailOtp, user.newEmailOtp.otp)) {
    return next(new Error("in-valid otp", { cause: 400 }))
  }
    user.email = user.newEmail
    user.confirmed = true
    user.emailOtp = undefined
    user.newEmail = undefined
    user.newEmailOtp = undefined
    await user.save()
    successRes({ res, data: user })


}

export const resendUpdateEmailOtp = async (req, res, next) => {
  const { email } = req.body
  const user = await usermodel.findOne({ email })
  if (!user) {
    return next(new Error('user not found', { cause: 404 }))
  }

  // old email
  const oldEmailOtp = createOtp()
  user.emailOtp.otp = hash(oldEmailOtp)
  user.emailOtp.expireIn = Date.now() + 60 * 1000
  emailEmitter.emit('sendEmail', { name: user.name, email: user.email, otp: oldEmailOtp })

  // new email
  const newEmailOtp = createOtp()
  user.newEmailOtp.otp = hash(newEmailOtp)
  user.newEmailOtp.expireIn = Date.now() + 60 * 1000
  emailEmitter.emit('sendEmail', { name: user.name, email: user.newEmail, otp: newEmailOtp })
  await user.save()

  successRes({ res, status: 202 })
}

export const updatePassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword) {
      return next(new Error("New password is required", { cause: 400 }));
    }
    const user = await usermodel.findById(req.user._id).select("+password");
    if (!user) {
      return next(new Error("User not found", { cause: 404 }));
    }
    user.password = newPassword;
    user.changedCredentialsAt = Date.now();
    await user.save();

    successRes({ res, message: "Password updated successfully" });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const tokenData = req.decoded;
    const user = req.user;

    await revokeTokenModel.create({
      userId: user._id,
      jti: tokenData.jti,
      expireIn: tokenData.iat + 7 * 24 * 60 * 60,
    });

    successRes({ res });
  } catch (error) {
    next(error);
  }
};


export const logoutFromAllDevices = async (req, res, next) => {
  const user = req.user;
  user.credentialsChangedAt  = Date.now();
  await user.save();
  successRes({ res });
};

