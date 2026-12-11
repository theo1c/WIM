import mysql from "mysql2/promise";

// The pool reuses connections instead of opening a new one for every request
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "weldstock",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "weldstock",
  charset: "utf8mb4",
  waitForConnections: true,
  connectionLimit: 10,
});
