import "server-only";
import nodemailer from "nodemailer";

// Public address of the site, used in email links
export function siteUrl() {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

let transporter = null;

function getTransporter() {
  if (!process.env.SMTP_HOST) return null;
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT ?? 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = SSL from the start, 587 = STARTTLS
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }
  return transporter;
}

// // Sends one email. Without SMTP settings it prints the message instead,
// // which is handy in development.
// // unsubscribeUrl adds the List-Unsubscribe header mail apps use.
// export async function sendMail({ to, subject, text, html, unsubscribeUrl }) {
//   const transport = getTransporter();
//   if (!transport) {
//     console.log(`\n--- EMAIL (not sent) ---\nTo: ${to}\nSubject: ${subject}\n\n${text}\n------------------------\n`);
//     return;
//   }

//   await transport.sendMail({
//     from: process.env.MAIL_FROM,
//     to,
//     subject,
//     text,
//     html,
//     headers: unsubscribeUrl
//       ? { "List-Unsubscribe": `<${unsubscribeUrl}>` }
//       : undefined,
//   });
// }


// Sends one email. Without SMTP settings it prints the message instead,
// which is handy in development.
// unsubscribeUrl adds the List-Unsubscribe header mail apps use.
export async function sendMail({ to, subject, text, html, unsubscribeUrl }) {
  const transport = getTransporter();
  if (!transport) {
    console.log(`\n--- EMAIL (not sent) ---\nTo: ${to}\nSubject: ${subject}\n\n${text}\n------------------------\n`);
    return;
  }

  const info = await transport.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject,
    text,
    html,
    headers: unsubscribeUrl
      ? { "List-Unsubscribe": `<${unsubscribeUrl}>` }
      : undefined,
  });

  // What the SMTP server answered (useful when a mail does not arrive)
  console.log(
    `Email to ${to}: accepted=${JSON.stringify(info.accepted)} rejected=${JSON.stringify(info.rejected)} response=${info.response}`
  );
}
