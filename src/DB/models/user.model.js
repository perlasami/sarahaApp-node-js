import { Schema , Types, model} from "mongoose";
import { hash, compare } from "../../utils/bcrypt.js";
import { Message } from "./message.model.js";
import { imageSchema } from "./message.model.js";
export const Roles = {
  admin: "admin",
  user: "user"
};
Object.freeze(Roles);



export const Gender = {
  male: "male",
  female: "female"
};
Object.freeze(Gender);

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
    set(value) {
      return hash(value);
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
    required: true
  },
  confirmed: {
    type: Boolean,
    default: false
  },

  
  emailOtp: {
    otp: { type: String },
    expireIn: { type: Date }
  },

  
  passwordOtp: {
    type: String
  },

  
  newEmail: {
    type: String
  },

  
  newEmailOtp: {
    otp: { type: String },
    expireIn: { type: Date }
  },
  deletedBy:{
    type:Types.ObjectId,
    ref:"user"
  },
  isActive:{
    type:Boolean,
    default:true
  },
  profileImage:{
    public_id:String,
    secure_url:String
  },
  coverImages:[
   { public_id:String,
    secure_url:String}

  ],

 

  credentialsChangedAt: {
    type: Date
  }
}, 
 {
  timestamps: true,
  toJSON: {
    getters: true,
    virtuals: true
  },
  toObject: {
    getters: true,
    virtuals: true
  },
  virtuals: {
    userData: {
      get() {
        return `hello user ${this.name} your age is ${this.age}`;
      }
    }
  },

  methods: {
    comparePass(password) {
      return compare(password, this.password);
    }
  }
});
schema.virtual('messages', {
  localField: '_id',
  foreignField: 'to',
  ref: 'Message'
});

const usermodel = model("users", schema);
export default usermodel;
