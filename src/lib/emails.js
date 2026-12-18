import "server-only";

// Escapes text that is placed inside email HTML
export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Simple, widely supported HTML layout (inline styles only)
export function emailShell(title, bodyHtml) {
  return `<!doctype html>
<html>
<body style="margin:0;padding:24px;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#0b0d12;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;">
    <div style="background:#0b0d12;color:#f4f6f8;padding:16px 24px;font-size:18px;font-weight:bold;">FIN GT-Events</div>
    <div style="padding:24px;line-height:1.5;">
      <h1 style="margin:0 0 16px;font-size:20px;">${title}</h1>
      ${bodyHtml}
    </div>
  </div>
</body>
</html>`;
}

// The email that asks the subscriber to confirm the address
export function confirmationEmail(confirmUrl) {
  const subject = "Confirm your FIN GT-Events subscription";
  const text = [
    "Moi!",
    "",
    "Joku (toivottavasti sinä) on pyytänyt vastaanottamaan viikkokisojen tuloksia sovelluksesta FIN GT-Events sähköpostin välityksellä.",
    "",
    `Vahvista viikkokisojen tulossähköpostin tilaus: ${confirmUrl}`,
    "",
    "Jos et ole pyytänyt tätä sähköpostia, unohda tämä viesti",
  ].join("\n");

  const html = emailShell(
    "Vahvista viikkokisojen tulossähköpostin tilaus",
    `<p>Joku (toivottavasti sinä) on pyytänyt vastaanottamaan viikkokisojen tuloksia sovelluksesta FIN GT-Events sähköpostin välityksellä.</p>
      <p><a href="${confirmUrl}" style="display:inline-block;background:#e31b2f;color:#ffffff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:bold;">Confirm subscription</a></p>
      <p style="color:#666666;font-size:13px;">Jos et ole pyytänyt tätä sähköpostia, unohda tämä viesti</p>`
  );

  return { subject, text, html };
}
