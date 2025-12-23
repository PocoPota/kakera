import { createFileRoute } from "@tanstack/react-router";
import { SpeechRecognition } from "../components/SpeechRecognition";

export const Route = createFileRoute("/")({ component: App });

function App() {
	return (
		<div style={{ minHeight: "100vh", padding: "20px" }}>
			<div style={{ textAlign: "center", marginBottom: "40px" }}>
				<h1 style={{ fontSize: "2.5rem", marginBottom: "10px" }}>Kakera</h1>
				<p style={{ color: "#666" }}>
					Web Speech APIを使ったリアルタイム音声認識
				</p>
			</div>
			<SpeechRecognition />
		</div>
	);
}
