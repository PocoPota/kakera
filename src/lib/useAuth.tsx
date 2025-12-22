import type { User } from "firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChange } from "./auth";
import { ensureUser } from "./server/users";

interface AuthContextType {
	user: User | null;
	loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
	user: null,
	loading: true,
});

const ensureUserInDatabase = async (user: User) => {
	try {
		await ensureUser({
			data: {
				firebaseUid: user.uid,
				email: user.email || "",
				displayName: user.displayName,
				photoUrl: user.photoURL,
			},
		});
	} catch (error) {
		console.error("Failed to ensure user in database:", error);
	}
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const unsubscribe = onAuthStateChange(async (user) => {
			setUser(user);
			setLoading(false);

			if (user) {
				await ensureUserInDatabase(user);
			}
		});

		return () => unsubscribe();
	}, []);

	return (
		<AuthContext.Provider value={{ user, loading }}>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
};
