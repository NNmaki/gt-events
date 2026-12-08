import fs from "node:fs";
import mysql from "mysql2/promise";

// Chooses how the connection is secured:
// - Production: TLS (DB_SSL=true), the certificate is verified.
// - Development: the server's public key is read from a local file,
//   so the password is never exchanged using an unverified key.
function getSecurityOptions() {
  if (process.env.DB_SSL === "true") {
    const ca = process.env.DB_SSL_CA?.replace(/\\n/g, "\n");
    return { ssl: ca ? { ca } : {} };
  }

  if (process.env.DB_SERVER_PUBLIC_KEY_FILE) {
    return {
      serverPublicKey: fs.readFileSync(process.env.DB_SERVER_PUBLIC_KEY_FILE),
    };
  }

  return {};
}

// In development Next.js reloads modules on every save.
// Keep the pool on globalThis so new connections are not created each time.
const globalForDb = globalThis;

export const pool =
  globalForDb.mysqlPool ??
  mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    namedPlaceholders: true,
    ...getSecurityOptions(),
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.mysqlPool = pool;
}
