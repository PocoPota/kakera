import { createClient } from "@deepgram/sdk";
import { createServerFn } from "@tanstack/react-start";

export const getDeepgramToken = createServerFn({ method: "GET" }).handler(
	async () => {
		const apiKey = process.env.DEEPGRAM_API_KEY;

		if (!apiKey) {
			throw new Error("DEEPGRAM_API_KEY is not configured");
		}

		try {
			const deepgram = createClient(apiKey);
			const { result, error } = await deepgram.manage.createProjectKey(
				process.env.DEEPGRAM_PROJECT_ID || "",
				{
					comment: "Temporary token for real-time transcription",
					scopes: ["usage:write"],
					time_to_live_in_seconds: 3600, // 1 hour
				},
			);

			if (error) {
				throw error;
			}

			return { token: result.key };
		} catch (error) {
			console.error("Error creating Deepgram token:", error);
			// Fallback: return the API key directly (not recommended for production)
			return { token: apiKey };
		}
	},
);
