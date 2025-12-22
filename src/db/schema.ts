import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
	id: integer({ mode: "number" }).primaryKey({
		autoIncrement: true,
	}),
	firebaseUid: text("firebase_uid").notNull().unique(),
	email: text("email").notNull(),
	displayName: text("display_name"),
	photoUrl: text("photo_url"),
	createdAt: integer("created_at", { mode: "timestamp" })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: integer("updated_at", { mode: "timestamp" })
		.notNull()
		.default(sql`(unixepoch())`),
});
