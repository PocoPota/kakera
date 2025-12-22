import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { db } from "../../db";
import { users } from "../../db/schema";

interface EnsureUserInput {
	firebaseUid: string;
	email: string;
	displayName?: string | null;
	photoUrl?: string | null;
}

export const ensureUser = createServerFn({ method: "POST" })
	.inputValidator((data: EnsureUserInput) => data)
	.handler(async ({ data }) => {
		const { firebaseUid, email, displayName, photoUrl } = data;

		if (!firebaseUid || !email) {
			throw new Error("firebaseUid and email are required");
		}

		// Check if user already exists
		const existingUser = await db
			.select()
			.from(users)
			.where(eq(users.firebaseUid, firebaseUid))
			.get();

		if (existingUser) {
			return { user: existingUser, created: false };
		}

		// Create new user
		const newUser = await db
			.insert(users)
			.values({
				firebaseUid,
				email,
				displayName: displayName || null,
				photoUrl: photoUrl || null,
			})
			.returning()
			.get();

		return { user: newUser, created: true };
	});
