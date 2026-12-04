import mysql from "mysql2/promise";

// Kehityksessä Next.js lataa moduulit uudelleen tallennettaessa.
// Tallennetaan pooli globalThisiin, jotta yhteyksiä ei synny joka kerta uusia.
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
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.mysqlPool = pool;
}