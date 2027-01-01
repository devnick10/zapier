import nodemailer from "nodemailer";

const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

export const sendMail = async ({ to, body }: { to: string; body: string }) => {
  try {
    await mailer.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject: "Zapier Notification",
      text: body,
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error("Error sending email:", error);
  }
};
