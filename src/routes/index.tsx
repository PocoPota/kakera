import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: App });

function App() {
	return (
		<div>
			<h1>Kakera</h1>
			<p>Welcome to Kakera!</p>
		</div>
	);
}
