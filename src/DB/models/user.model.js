//import { hash } from "../../utils/bycrypt.js";
import { Schema , model} from "mongoose";
import { hash, compare } from "../../utils/bcrypt.js";
export const Roles={
    admin:"admin",
    user:"user"
}
Object.freeze(Roles)
export const Gender={
    male:"male",
    female:"female"
}
Object.freeze(Roles)
const schema = new Schema({
    name: {
        type: String,
        required: true,
        maxlength: 30,
        minlength: 3
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true,
        minlength: 4,
        set(value){
            return hash(value)
        }
        
        
    },
    age: {
        type: Number
    },
    role: {
        type: String,
        enum: Object.values(Roles), 
        default: Roles.user 
    },
    gender: {
        type: String,
        enum: Object.values(Gender), 
        default: Gender.male
    },
    phone: {
        type: String,
        required:true,
    },
     confirmed: {
         type: Boolean,
        default: false,
     },
     emailOtp: {
         type: String,      
     },
     passwordOtp: {
         type: String,      
     },
     credentialsChangedAt:{
        type:Date
     }
}, {
    timestamps: true,
    methods:{
        comparePass(password){
            return compare(password,this.password)
        }
    }
});

const usermodel=model("users",schema);
export default usermodel;