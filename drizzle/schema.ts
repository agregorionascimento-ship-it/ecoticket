import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Guichês (postos de atendimento)
 */
export const counters = mysqlTable("counters", {
  id: int("id").autoincrement().primaryKey(),
  number: int("number").notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  status: mysqlEnum("status", ["available", "busy", "closed"]).default("available").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Counter = typeof counters.$inferSelect;
export type InsertCounter = typeof counters.$inferInsert;

/**
 * Atendentes
 */
export const attendants = mysqlTable("attendants", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  counterId: int("counterId").notNull().references(() => counters.id, { onDelete: "cascade" }),
  status: mysqlEnum("status", ["available", "busy", "break", "offline"]).default("offline").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Attendant = typeof attendants.$inferSelect;
export type InsertAttendant = typeof attendants.$inferInsert;

/**
 * Senhas (tickets)
 */
export const tickets = mysqlTable("tickets", {
  id: int("id").autoincrement().primaryKey(),
  number: int("number").notNull(),
  type: mysqlEnum("type", ["normal", "preferential"]).notNull(),
  status: mysqlEnum("status", ["waiting", "called", "served", "cancelled"]).default("waiting").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  calledAt: timestamp("calledAt"),
  servedAt: timestamp("servedAt"),
  counterId: int("counterId").references(() => counters.id, { onDelete: "set null" }),
  attendantId: int("attendantId").references(() => attendants.id, { onDelete: "set null" }),
});

export type Ticket = typeof tickets.$inferSelect;
export type InsertTicket = typeof tickets.$inferInsert;

/**
 * Chamadas (histórico de chamadas)
 */
export const calls = mysqlTable("calls", {
  id: int("id").autoincrement().primaryKey(),
  ticketId: int("ticketId").notNull().references(() => tickets.id, { onDelete: "cascade" }),
  counterId: int("counterId").notNull().references(() => counters.id, { onDelete: "cascade" }),
  attendantId: int("attendantId").notNull().references(() => attendants.id, { onDelete: "cascade" }),
  calledAt: timestamp("calledAt").defaultNow().notNull(),
  servedAt: timestamp("servedAt"),
  duration: int("duration"), // em segundos
});

export type Call = typeof calls.$inferSelect;
export type InsertCall = typeof calls.$inferInsert;

/**
 * Configurações do sistema
 */
export const systemConfig = mysqlTable("systemConfig", {
  id: int("id").autoincrement().primaryKey(),
  lastTicketNumber: int("lastTicketNumber").default(0).notNull(),
  lastResetDate: timestamp("lastResetDate").defaultNow().notNull(),
  clinicName: varchar("clinicName", { length: 255 }),
  clinicCNPJ: varchar("clinicCNPJ", { length: 20 }),
  clinicPhone: varchar("clinicPhone", { length: 20 }),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SystemConfig = typeof systemConfig.$inferSelect;
export type InsertSystemConfig = typeof systemConfig.$inferInsert;