import { useAuth } from "../lib/useAuth";
import { loginWithGoogle, logout } from "../lib/auth";

export function Header() {
	const { user, loading } = useAuth();

	const handleLogin = async () => {
		try {
			await loginWithGoogle();
		} catch (error) {
			console.error("Login failed:", error);
		}
	};

	const handleLogout = async () => {
		try {
			await logout();
		} catch (error) {
			console.error("Logout failed:", error);
		}
	};

	if (loading) {
		return (
			<header>
				<div>Loading...</div>
			</header>
		);
	}

	return (
		<header>
			{user ? (
				<div>
					<span>{user.displayName}</span>
					<button type="button" onClick={handleLogout}>
						Logout
					</button>
				</div>
			) : (
				<button type="button" onClick={handleLogin}>
					Login
				</button>
			)}
		</header>
	);
}
