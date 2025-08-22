import userRouter from "./modules/usermodule.js/user.controller.js"
import authRouter from "./modules/authmodule.js/auth.controller.js"
import messageRouter from "./modules/messagemodule.js/message.controller.js"
import connectDB from "./DB/connection.js"
import "dotenv/config"
import { sendEmail } from "./utils/sendEmail/sendEmail.js"
const startApp=async(app,express)=>{
    const port=process.env.PORT
    app.use(express.json())
    await connectDB();
    app.use("/uploads",express.static("./uploads"));
    app.use("/user",userRouter);
    app.use("/auth",authRouter);
    app.use("/message",messageRouter);

   app.use((err, req, res, next) => {  
    return res.status(err.cause||500).json({ errMsg: err.message, status: err.cause||500, stack: err.stack })
})

   // sendEmail({ to, subject, html });

    app.listen(port,()=>{
        console.log(`server starts at port`,port);
    })
}

export default startApp;