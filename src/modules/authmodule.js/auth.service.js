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
import { customAlphabet } from "nanoid";

import { template } from "../../utils/sendEmail/generateHtml.js";
import { sendEmail } from "../../utils/sendEmail/sendEmail.js";
import { createOtp, emailEmitter } from "../../utils/sendEmail/email_events.js";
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
            emailOtp:hash(otp)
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


        const accesstoken = jwt.sign(payload, accessSignature, { expiresIn: "20m" });
        const refreshtoken = jwt.sign(payload, refreshSignature, { expiresIn: "7d" });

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

        const user = await decodeToken({ tokenType: types.refresh, token, next });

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
            { expiresIn: '1 H' } 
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

    
    const isOtpValid = compare(emailOtp, user.emailOtp);

    if (!isOtpValid) {
        return next(new Error("Invalid OTP"));
    }

    
    user.confirmed = true;
    user.otp = undefined; 
    await user.save();

    successRes({ res, message: "Email confirmed successfully", status: 200 });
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
        user.passwordOtp = hash(otp);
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

        
        const isMatch = compare(otp, user.passwordOtp);
        if (!isMatch) {
            return next(new Error("Invalid OTP", { cause: 400 }));
        }

        
        user.password = newPassword; 
        credentialsChangedAt:Date.now()
        user.passwordOtp = undefined; 
        await user.save(); 


        successRes({ res, status: 202 });
    } catch (err) {
        next(err);
    }
};
