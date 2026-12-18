// Sends a small test email to find out what makes a mail disappear.
// Usage: node --env-file=.env scripts/mail-test.mjs <address> <plain|html|unsub>
import nodemailer from "nodemailer";

const [to, variant = "plain"] = process.argv.slice(2);
if (!to) {
  console.error("Usage: node --env-file=.env scripts/mail-test.mjs <address> <plain|html|unsub>");
  process.exit(1);
}

const port = Number(process.env.SMTP_PORT ?? 465);
const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port,
  secure: port === 465,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
});

const message = {
  from: process.env.MAIL_FROM,
  to,
  // The time in the subject keeps every test a separate message
  subject: `Mail test (${variant}) ${new Date().toISOString()}`,
  text: "This is a test message from FIN GT-Events.",
};

if (variant === "html" || variant === "unsub") {
  message.html =
    '<p>This is a <b>test</b> message from FIN GT-Events.</p><p><a href="https://gt-events.nnmaki.com/">Open the site</a></p>';
}
if (variant === "unsub") {
  message.headers = {
    "List-Unsubscribe": "<https://gt-events.nnmaki.com/subscribe/unsubscribe?token=test>",
  };
}

const info = await transport.sendMail(message);
console.log(info.accepted, info.rejected, info.response);
