import { bigint, pgEnum, timestamp, uuid } from "drizzle-orm/pg-core";

export const id = () => uuid("id").primaryKey().defaultRandom();

/** Every table has these. A database trigger keeps updated_at current for any writer. */
export const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
};

/** Money is integer minor units (cents) with a currency code beside it. */
export const minor = (name: string) => bigint(name, { mode: "number" });

export const currency = pgEnum("currency", ["KES", "USD"]);

export const utc = (name: string) => timestamp(name, { withTimezone: true });
