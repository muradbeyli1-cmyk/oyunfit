import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  real,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull().default("parent"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)],
);

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: integer("user_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

export const profiles = pgTable(
  "profiles",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull(),
    name: text("name").notNull(),
    gender: text("gender").notNull(), // "oglan" | "qiz"
    birthYear: integer("birth_year").notNull(),
    avatar: text("avatar").notNull().default("🦊"),
    coins: integer("coins").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("profiles_user_idx").on(t.userId)],
);

export const gameResults = pgTable(
  "game_results",
  {
    id: serial("id").primaryKey(),
    profileId: integer("profile_id").notNull(),
    gameId: text("game_id").notNull(),
    category: text("category").notNull(),
    level: integer("level").notNull().default(1),
    score: integer("score").notNull(), // 0-100 (çətinliyə görə düzəldilmiş)
    rawScore: integer("raw_score").notNull(), // 0-100 (dəqiqlik əsaslı)
    correct: integer("correct").notNull().default(0),
    wrong: integer("wrong").notNull().default(0),
    total: integer("total").notNull().default(0),
    durationSec: integer("duration_sec").notNull().default(0),
    playedAt: timestamp("played_at").notNull().defaultNow(),
  },
  (t) => [
    index("results_profile_idx").on(t.profileId),
    index("results_game_idx").on(t.gameId),
  ],
);

export const norms = pgTable(
  "norms",
  {
    id: serial("id").primaryKey(),
    age: integer("age").notNull(),
    gender: text("gender").notNull(),
    skill: text("skill").notNull(),
    mean: real("mean").notNull(),
    sd: real("sd").notNull(),
  },
  (t) => [uniqueIndex("norms_unique_idx").on(t.age, t.gender, t.skill)],
);
