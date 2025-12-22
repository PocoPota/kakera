import {
	signOut as firebaseSignOut,
	onAuthStateChanged,
	signInWithPopup,
	type User,
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";

export const loginWithGoogle = async () => {
	try {
		const result = await signInWithPopup(auth, googleProvider);
		return result.user;
	} catch (error) {
		console.error("Error during Google login:", error);
		throw error;
	}
};

export const logout = async () => {
	try {
		await firebaseSignOut(auth);
	} catch (error) {
		console.error("Error during logout:", error);
		throw error;
	}
};

export const onAuthStateChange = (callback: (user: User | null) => void) => {
	return onAuthStateChanged(auth, callback);
};
