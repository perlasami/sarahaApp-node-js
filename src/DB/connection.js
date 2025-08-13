import mongoose from 'mongoose';

const connectDB=async()=>{
    try{
        await mongoose.connect(process.env.URI);
        console.log("databaase connected");

    }catch(error){
        console.log(`the error in the database is ${error}` )
    }
}

export default connectDB;