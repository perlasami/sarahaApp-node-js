import jwt from 'jsonwebtoken'
import userModel, { Roles } from '../DB/models/user.model.js'
import { findById } from '../DB/DBServices.js'
import { revokeTokenModel } from '../DB/models/revokeToken.model.js'
export const types = {
  access: "access",
  refresh: "refresh"
}
Object.freeze(types)

export const decodeToken = async ({ tokenType = types.access, token, bearer, next }) => {
  try {
    if (!bearer || !token) {
      return next(new Error('invalid token'))
    }

    let accessSignature = ""
    let refreshSignature = ""

    switch (bearer) {
      case Roles.admin:
        accessSignature = process.env.admin_access_signature
        refreshSignature = process.env.admin_refresh_signature
        break
      case Roles.user:
        accessSignature = process.env.user_access_signature
        refreshSignature = process.env.user_refresh_signature
        break
      default:
        return next(new Error("Invalid role"))
    }

    const signature = tokenType === types.access ? accessSignature : refreshSignature

    const payload = jwt.verify(token, signature)

    const user = await findById(userModel, payload._id)
    if (!user) {
      return next(new Error('user not found', { cause: 404 }))
    }

    
    if (await revokeTokenModel.findOne({ jti: payload.jti })) {
      return next(new Error("token is revoked"))
    }

    if (!user.confirmed) {
      return next(new Error('email not confirmed ', { cause: 400 }))
    }
    if (user.credentialsChangedAt?.getTime() >= payload.iat * 1000) {
      return next(new Error('please login again', { cause: 404 }))
    }

    
    payload.role = user.role

    
    return { user, decoded: payload }

  } catch (error) {
    return next(new Error(error.message, { cause: 400 }))
  }
}


export const auth = (activation=true) => {
  return async (req, res, next) => {
    try {
      const { authorization } = req.headers

      if (!authorization || !authorization.includes(" ")) {
        return next(new Error("Authorization header missing or invalid", { cause: 401 }))
      }

      
      const [bearer, token] = authorization.split(" ")

      
      const {user,decoded} = await decodeToken({ token, bearer, next })
      if(activation){
        if(!user.isActive){
          return next(new Error('this account is deleted'))

        }

      }

      req.user = user
      req.decoded=decoded
      next()
    } catch (error) {
      next(new Error(error.message, { cause: 401 }))
    }
  }
}

export const allowTo = (...roles) => {
  return async (req, res, next) => {
    const user = req.user
    if (!roles.includes(user.role)) {
      return next(new Error("you are not allowed to enter this endpoint"))
    }
    next()
  }
}
