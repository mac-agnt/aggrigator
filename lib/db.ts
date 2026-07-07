import mysql, { type RowDataPacket } from "mysql2/promise";

const connectionUri =
  process.env.DATABASE_URL ||
  `mysql://${process.env.MYSQL_USER || "aggrigator"}:${process.env.MYSQL_PASSWORD || "aggrigator_password"}@${process.env.MYSQL_HOST || "127.0.0.1"}:${process.env.MYSQL_PORT || "3306"}/${process.env.MYSQL_DATABASE || "aggrigator"}`;

const pool = mysql.createPool({
  uri: connectionUri,
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
});

export interface UserRecord extends RowDataPacket {
  id: string;
  full_name: string;
  business_name: string | null;
  email: string;
  password_hash: string;
  created_at: Date;
}

let schemaReady: Promise<void> | null = null;

export function ensureAuthSchema() {
  schemaReady ??= pool
    .execute(`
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
    `)
    .then(() => undefined);

  return schemaReady;
}

export async function findUserByEmail(email: string) {
  await ensureAuthSchema();
  const [rows] = await pool.execute<UserRecord[]>(
    "SELECT * FROM users WHERE email = :email LIMIT 1",
    { email: email.toLowerCase() }
  );
  return rows[0] || null;
}

export async function createUser(input: {
  id: string;
  fullName: string;
  businessName: string;
  email: string;
  passwordHash: string;
}) {
  await ensureAuthSchema();
  await pool.execute(
    `
      INSERT INTO users (id, full_name, business_name, email, password_hash)
      VALUES (:id, :fullName, :businessName, :email, :passwordHash)
    `,
    {
      id: input.id,
      fullName: input.fullName,
      businessName: input.businessName || null,
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
    }
  );
}
