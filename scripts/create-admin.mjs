// Creates an admin user.
// Usage: npm run create-admin -- <username>
import fs from "node:fs";
import readline from "node:readline";
import { Writable } from "node:stream";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";

const username = process.argv[2];
if (!username) {
  console.error("Usage: npm run create-admin -- <username>");
  process.exit(1);
}

// Asks for input without echoing the characters
function askHidden(question) {
  return new Promise((resolve) => {
    let muted = false;
    const output = new Writable({
      write(chunk, encoding, callback) {
        if (!muted) process.stdout.write(chunk, encoding);
        callback();
      },
    });
    const rl = readline.createInterface({
      input: process.stdin,
      output,
      terminal: true,
    });
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
    muted = true; // the question itself is already printed
  });
}

const password = await askHidden("Password (min 10 characters): ");
if (password.length < 10) {
  console.error("Password is too short.");
  process.exit(1);
}
const again = await askHidden("Repeat password: ");
if (password !== again) {
  console.error("Passwords do not match.");
  process.exit(1);
}

const keyFile = process.env.DB_SERVER_PUBLIC_KEY_FILE;
const connection = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  ...(keyFile ? { serverPublicKey: fs.readFileSync(keyFile) } : {}),
});

try {
  const hash = await bcrypt.hash(password, 12);
  await connection.execute(
    "INSERT INTO admin_user (username, password_hash) VALUES (?, ?)",
    [username, hash]
  );
  console.log(`Admin "${username}" created.`);
} catch (error) {
  if (error.code === "ER_DUP_ENTRY") {
    console.error(`Username "${username}" already exists.`);
  } else {
    throw error;
  }
} finally {
  await connection.end();
}
