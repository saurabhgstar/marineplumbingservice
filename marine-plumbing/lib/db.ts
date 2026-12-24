import "server-only";
import path from "node:path";
import fs from "node:fs";

type Row = Record<string, any>;
export interface Db {
  kind: "mysql" | "sqlite";
  all(sql: string, args?: any[]): Promise<Row[]>;
  run(sql: string, args?: any[]): Promise<void>;
}

const tables = (mysql: boolean) => {
  const text = mysql ? "LONGTEXT" : "TEXT";
  const blob = mysql ? "LONGBLOB" : "BLOB";
  const end = mysql ? " CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci" : "";
  return [
    `CREATE TABLE IF NOT EXISTS docs (id VARCHAR(80) PRIMARY KEY, collection VARCHAR(40) NOT NULL, sort INT NOT NULL DEFAULT 0, data ${text} NOT NULL, created_at VARCHAR(30) NOT NULL, updated_at VARCHAR(30) NOT NULL)${end}`,
    `CREATE TABLE IF NOT EXISTS media (id VARCHAR(80) PRIMARY KEY, filename VARCHAR(190) NOT NULL, alt VARCHAR(300) NOT NULL DEFAULT '', mime VARCHAR(80) NOT NULL, width INT, height INT, size INT NOT NULL, source VARCHAR(500), data ${blob} NOT NULL, created_at VARCHAR(30) NOT NULL)${end}`,
    `CREATE TABLE IF NOT EXISTS users (id VARCHAR(80) PRIMARY KEY, email VARCHAR(190) NOT NULL UNIQUE, name VARCHAR(120) NOT NULL, role VARCHAR(20) NOT NULL, hash VARCHAR(300) NOT NULL, created_at VARCHAR(30) NOT NULL)${end}`,
    `CREATE TABLE IF NOT EXISTS sessions (token VARCHAR(80) PRIMARY KEY, user_id VARCHAR(80) NOT NULL, expires BIGINT NOT NULL)${end}`,
  ];
};

async function open(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  let db: Db;
  if (url) {
    const mysql = await import("mysql2/promise");
    // "localhost" can resolve to IPv6, which Hostinger's database users aren't allowed to connect from.
    const pool = mysql.createPool({ uri: url.replace(/@localhost(?=[:/])/, "@127.0.0.1"), connectionLimit: 5, charset: "utf8mb4" });
    db = {
      kind: "mysql",
      all: async (sql, args = []) => (await pool.query(sql, args))[0] as Row[],
      run: async (sql, args = []) => void (await pool.query(sql, args)),
    };
  } else {
    // Built into Node, so there is nothing to install for local work.
    const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
    const dir = process.env.DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
    fs.mkdirSync(dir, { recursive: true });
    const file = new DatabaseSync(path.join(dir, "site.db"));
    file.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;");
    db = {
      kind: "sqlite",
      all: async (sql, args = []) => file.prepare(sql).all(...args) as Row[],
      run: async (sql, args = []) => void file.prepare(sql).run(...args),
    };
  }
  for (const t of tables(db.kind === "mysql")) await db.run(t);
  const { seed } = await import("./seed");
  await seed(db);
  return db;
}

const g = globalThis as unknown as { __db?: Promise<Db> };
export function db(): Promise<Db> {
  if (!g.__db) {
    g.__db = open();
    g.__db.catch(() => (g.__db = undefined)); // try again on the next request
  }
  return g.__db;
}
