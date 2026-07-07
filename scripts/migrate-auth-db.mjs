import mysql from "mysql2/promise";

const connectionUri =
  process.env.DATABASE_URL ||
  `mysql://${process.env.MYSQL_USER || "aggrigator"}:${process.env.MYSQL_PASSWORD || "aggrigator_password"}@${process.env.MYSQL_HOST || "127.0.0.1"}:${process.env.MYSQL_PORT || "3306"}/${process.env.MYSQL_DATABASE || "aggrigator"}`;

const schema = `
  CREATE TABLE IF NOT EXISTS users (
    id CHAR(36) PRIMARY KEY,
    full_name VARCHAR(160) NOT NULL,
    business_name VARCHAR(180) NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX users_email_idx (email)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
`;

const maxAttempts = Number(process.env.DB_MIGRATION_ATTEMPTS || 30);

for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
  try {
    const connection = await mysql.createConnection(connectionUri);
    await connection.execute(schema);
    await connection.end();
    console.log("Auth database schema is ready.");
    process.exit(0);
  } catch (error) {
    if (attempt === maxAttempts) {
      console.error("Auth database migration failed.", error);
      process.exit(1);
    }
    console.log(`Waiting for database before migration (${attempt}/${maxAttempts})...`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}
