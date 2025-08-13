import nodemailer from "nodemailer";
import "dotenv/config"
export const sendEmail = async ({ to, subject, html } = {}) => {
    if (!to || !subject || !html) {
        throw new Error("Missing email parameters: to, subject, and html are required.");
    }

    const transporter = nodemailer.createTransport({
        host: process.env.host,
        port: process.env.port,
        secure: false,
        service: "gmail",
        auth: {
            user: process.env.user,
            pass: process.env.pass,
        },
    });

    try {
        const info = await transporter.sendMail({
            from: `sarahaApp "<${process.env.user}>"`,
            to,
            subject,
            text: "Hello world?",
            html,
        });
        console.log("Email sent:", info.messageId);
    } catch (err) {
        console.error("Email send failed:", err);
    }
};

