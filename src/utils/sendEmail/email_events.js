import { EventEmitter } from 'events';
import { sendEmail } from './sendEmail.js';
import { template } from './generateHtml.js';
import { customAlphabet } from "nanoid";
export const emailEmitter = new EventEmitter();
export const createOtp=()=>{
    const otp=customAlphabet("012875326",6)()
    return otp
} 
emailEmitter.on('confirmEmail', async ({ email, userName, otp }) => {
    console.log("email sending.....")
    const subject = 'Confirm email';
    const html = template(otp, userName, subject);
    await sendEmail({
        to: email,
        html,
        subject
    });
    console.log("email sent")
});

emailEmitter.on('sendPasswordOTP', async ({ email, userName, otp }) => {
    console.log("email sending.....")
    const subject = 'forget paswword';
    const html = template(otp, userName, subject);
    await sendEmail({
        to: email,
        html,
        subject
    });
    console.log("email sent")
});

emailEmitter.on('sendEmail', ({ name, otp, email }) => {
    sendEmail({
        to: email,
        subject: "Your confirmation code",
        html: template(otp, name)
    });
});
