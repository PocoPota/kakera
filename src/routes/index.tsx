import { createFileRoute } from "@tanstack/react-router";
import { RealtimeTranscription } from "../components/RealtimeTranscription";

export const Route = createFileRoute("/")({ component: App });

function App() {
	return (
		<div>
			<h1>Kakera</h1>
			<RealtimeTranscription />
		</div>
	);
}
