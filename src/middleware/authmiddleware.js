import jwt from 'jsonwebtoken'
import userModel from '../DB/models/user.model.js'
import { findById } from '../DB/DBServices.js'

export const types = {
    access: "access",
    refresh: "refresh"
}
Object.freeze(types)

export const decodeToken = async ({ tokenType = types.access, token, next }) => {
    try {
        const [bearer,token] = authorization.split(" ")           
        if (!bearer || !token) {
            return next(new Error('invalid token'))
        }
        let accessSignature = ""
        let refreshSignature = ""
        switch (bearer) {
            case Roles.admin:
                accessSignature = process.env.admin_access_signature
                refreshSignature = process.env.admin_refresh_signature
                break;
            case Roles.user:
                accessSignature = process.env.user_access_signature
                refreshSignature = process.env.user_refresh_signature
                break;
        }

        const signature = tokenType === types.access ? accessSignature : refreshSignature;
        

        const payload = jwt.verify(token, signature);

        const user = await findById(userModel, payload._id);
        if (!user) {
            return next(new Error('user not found', { cause: 404 }));
        }
        if (!user.confirmed) {
            return next(new Error('email not confirmed ', { cause: 400 }));
        }
        if (user.credentialsChangedAt?.getTime() >= data.iat * 1000) {
             return next(new Error('please login again', { cause: 404 }))
        }

        return payload;
    } catch (error) {
        return next(new Error(error.message, { cause: 400 }));
    }
};



export const auth = () => {
    return async (req, res, next) => {
        try {
            const { authorization } = req.headers;

            if (!authorization || !authorization.startsWith(process.env.bearer_key)) {
                return next(new Error("Authorization header missing or invalid", { cause: 401 }));
            }

           
            const token = authorization.split(" ")[1];

            
            const user = await decodeToken({ token, next });

            req.user = user;
            next();
        } catch (error) {
            next(new Error(error.message, { cause: 401 }));
        }
    };
};

export const allowTo=(...roles)=>{
      return async (req, res, next) =>{
        const user=req.user
        if (!roles.includes(user.role)){
            return next(new Error("you are nor allowed to enter this endpoint"))
        }
        next()
      }

}